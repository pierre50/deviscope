import type {
	CreateProjectBody,
	Message,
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
import { getErrorMessage } from "@/utils/utils";

export async function projectCoreRoutes(fastify: FastifyInstance) {
	const projectService = new ProjectService(fastify);

	/**
	 * POST / - Créer un nouveau projet
	 */
	fastify.post<{ Body: CreateProjectBody }>("/", async (request, reply) => {
		const identifiers = getIdentifiers(request);
		let projectData: CreateProjectBody = {} as CreateProjectBody;
		const fileParts: {
			buffer: Buffer;
			filename: string;
			mimetype: string;
			tempId: string | null;
		}[] = [];

		if (request.isMultipart()) {
			const parts = request.parts();
			for await (const part of parts) {
				if (part.type === "field" && part.fieldname === "project") {
					try {
						projectData = JSON.parse(part.value as string);
					} catch {
						return reply.status(400).send({ error: "Données projet invalides" });
					}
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
				zipCode: projectData.zipCode,
				currentStep: projectData.currentStep,
				activeGroupId: projectData.activeGroupId,
				userId: identifiers.userId,
				sessionId: identifiers.sessionId,
			});

			const idMap: Record<string, string> = {};

			// 1. Upload fichiers → construit idMap
			if (fileParts.length > 0 && projectData.files) {
				for (let i = 0; i < fileParts.length; i++) {
					const fileStream = fileParts[i];
					const fileMetadata = projectData.files[i];
					if (!fileStream || !fileMetadata) continue;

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

			// 2. Insert messages avec ids fichiers corrigés
			if (projectData.messages?.length) {
				const correctedMessages = projectData.messages.map((msg) => {
					if (msg.fileData?.id && idMap[msg.fileData.id]) {
						const newFileId = idMap[msg.fileData.id];
						return {
							...msg,
							fileData: {
								...msg.fileData,
								id: newFileId,
								url: `/projects/${newProject.id}/files/${newFileId}/view`,
							},
						};
					}
					return msg;
				});

				await Promise.all(
					correctedMessages.map((msg) =>
						projectService.messages.create(newProject.id, msg as Message),
					),
				);
			}

			return reply
				.status(201)
				.send({ data: newProject, fileIds: Object.values(idMap) });
		} catch (error: unknown) {
			return reply.status(500).send({ error: getErrorMessage(error) });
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
		} catch (error: unknown) {
			return reply.status(500).send({ error: getErrorMessage(error) });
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
		} catch (error: unknown) {
			return reply.status(500).send({ error: getErrorMessage(error) });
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
						name: request.body.name,
						activeGroupId: request.body.activeGroupId,
						currentStep: request.body.currentStep,
						status: request.body.status,
					},
				);

				return { data: updatedProject };
			} catch (error: unknown) {
				return reply.status(500).send({ error: getErrorMessage(error) });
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
		} catch (error: unknown) {
			return reply.status(500).send({ error: getErrorMessage(error) });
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
			} catch (error: unknown) {
				return reply.status(500).send({ error: getErrorMessage(error) });
			}
		},
	);
}
