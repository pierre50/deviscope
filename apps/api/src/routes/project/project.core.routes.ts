import type {
	ChatState,
	CreateProjectBody,
	UpdateProjectBody,
} from "@deviscope/shared";
import type { FastifyInstance } from "fastify";
import {
	getIdentifiers,
	guardAuthenticated,
	guardProjectLimit,
	guardProjectOwnership,
} from "@/routes/guards/project.guards";
import { ProjectService } from "@/services/project";

export async function projectCoreRoutes(fastify: FastifyInstance) {
	const projectService = new ProjectService(fastify);

	/**
	 * POST / - Créer un nouveau projet
	 */
	fastify.post<{ Body: CreateProjectBody }>("/", async (request, reply) => {
		const identifiers = getIdentifiers(request);
		let projectData: CreateProjectBody = {} as CreateProjectBody;
		const fileParts: any[] = [];

		if (request.isMultipart()) {
			const parts = request.parts();
			for await (const part of parts) {
				if (part.type === "field" && part.fieldname === "project") {
					projectData = JSON.parse(part.value as string);
				} else if (part.type === "file" && part.fieldname === "files") {
					const buffer = await part.toBuffer();
					const currentFileMetadata = (projectData.files ?? [])[
						fileParts.length
					];
					fileParts.push({
						buffer,
						filename: part.filename,
						mimetype: part.mimetype,
						tempId: currentFileMetadata?.id ?? null,
					});
				}
			}
		} else {
			projectData = request.body as CreateProjectBody;
		}

		if (!projectData)
			return reply.status(400).send({ error: "Missing project data" });

		if (!identifiers.userId && identifiers.sessionId) {
			try {
				await projectService.core.deleteSessionProjects(identifiers.sessionId);
			} catch (err) {
				request.server.log.warn(err, "Failed to cleanup old session projects");
			}
		}

		await guardProjectLimit(request, reply, projectService);

		try {
			const newProject = await projectService.core.create({
				name: projectData.name,
				category: projectData.category,
				zipCode: projectData.zipCode,
				chatState: projectData.chatState,
				userId: identifiers.userId,
				sessionId: identifiers.sessionId,
			});

			const idMap: Record<string, string> = {};

			if (fileParts.length > 0 && projectData.files) {
				for (let i = 0; i < fileParts.length; i++) {
					const fileStream = fileParts[i];
					const fileMetadata = projectData.files[i];
					if (!fileMetadata) continue;

					const newFile = await projectService.files.uploadProjectFile(
						newProject,
						identifiers.userId,
						identifiers.sessionId,
						fileStream.buffer,
						fileStream.filename,
						fileStream.mimetype,
						fileStream.buffer.length,
						fileMetadata.groupId,
					);

					if (fileStream.tempId) idMap[fileStream.tempId] = newFile.id;
				}
			}

			if (Object.keys(idMap).length > 0) {
				const chatState = projectData.chatState;

				for (const groupId in chatState.answers) {
					for (const stepId in chatState.answers[groupId]) {
						chatState.answers[groupId][stepId] =
							chatState.answers[groupId]?.[stepId]?.map(
								(val: string) => idMap[val] ?? val,
							) ?? [];
					}
				}

				chatState.messages = (chatState.messages || []).map((msg: any) => {
					if (msg.fileData?.id && idMap[msg.fileData.id]) {
						return {
							...msg,
							fileData: { ...msg.fileData, id: idMap[msg.fileData.id] },
						};
					}
					return msg;
				});

				const updatedProject = await projectService.core.update(
					newProject.id,
					identifiers.userId,
					identifiers.sessionId,
					{ chatState: chatState as ChatState },
				);

				return reply.status(201).send({ data: updatedProject });
			}

			return reply.status(201).send({ data: newProject });
		} catch (error: any) {
			return reply.status(500).send({ error: error.message });
		}
	});

	/**
	 * GET / - Lister les projets de l'utilisateur
	 */
	fastify.get("/", async (request, reply) => {
		try {
			const { userId } = guardAuthenticated(request, reply);
			const projects = await projectService.core.getAll(userId);
			return { data: projects };
		} catch (error: any) {
			if (error.statusCode) return error;
			return reply.status(500).send({ error: error.message });
		}
	});

	/**
	 * GET /:id - Récupérer un projet
	 */
	fastify.get<{ Params: { id: string } }>("/:id", async (request, reply) => {
		try {
			const { project } = await guardProjectOwnership(
				request,
				reply,
				projectService,
				request.params.id,
			);
			return { data: project };
		} catch (error: any) {
			if (error.statusCode) return error;
			return reply.status(500).send({ error: error.message });
		}
	});

	/**
	 * PATCH /:id - Mettre à jour un projet
	 */
	fastify.patch<{ Params: { id: string }; Body: UpdateProjectBody }>(
		"/:id",
		async (request, reply) => {
			try {
				const { project, userId, sessionId } = await guardProjectOwnership(
					request,
					reply,
					projectService,
					request.params.id,
				);

				const updatedProject = await projectService.core.update(
					project.id,
					userId,
					sessionId,
					{
						zipCode: request.body.zipCode,
						category: request.body.category,
						name: request.body.name,
						chatState: request.body.chatState,
						status: request.body.status,
					},
				);

				return { data: updatedProject };
			} catch (error: any) {
				if (error.statusCode) return error;
				return reply
					.status(403)
					.send({ error: "Action non autorisée sur ce projet" });
			}
		},
	);

	/**
	 * DELETE /:id - Supprimer un projet
	 */
	fastify.delete<{ Params: { id: string } }>("/:id", async (request, reply) => {
		try {
			const { project, userId, sessionId } = await guardProjectOwnership(
				request,
				reply,
				projectService,
				request.params.id,
			);
			await projectService.core.delete(project.id, userId, sessionId);
			return reply.status(204).send();
		} catch (error: any) {
			if (error.statusCode) return error;
			return reply
				.status(403)
				.send({ error: "Impossible de supprimer ce projet" });
		}
	});

	/**
	 * POST /migrate-from-session - Migrer un projet session → user
	 */
	fastify.post<{ Body: { projectId: string } }>(
		"/migrate-from-session",
		async (request, reply) => {
			await guardProjectLimit(request, reply, projectService);

			if (!request.user?.id)
				return reply.status(401).send({ message: "Non authentifié" });

			const { projectId } = request.body;
			const sessionId = request.cookies.session_id;

			if (!sessionId)
				return reply.status(401).send({ message: "Session ID requis" });

			try {
				const updatedProject = await projectService.core.migrateSessionToUser(
					sessionId,
					request.user.id,
					projectId,
				);
				return reply.status(200).send({ success: true, data: updatedProject });
			} catch (error: any) {
				fastify.log.error(error);
				return reply
					.status(400)
					.send({ message: "Erreur lors de la migration" });
			}
		},
	);
}
