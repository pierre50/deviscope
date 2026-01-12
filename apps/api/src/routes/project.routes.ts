import type { FastifyInstance } from "fastify";
import { ProjectService } from "../services/project.service";

export async function projectRoutes(fastify: FastifyInstance) {
	fastify.get("/projects", async (request: any, reply) => {
		try {
			const projects = await ProjectService.getAll(request.user.id);
			return { data: projects };
		} catch (error: any) {
			return reply.status(500).send({ error: error.message });
		}
	});

	fastify.get("/projects/:id", async (request: any, reply) => {
		const { id } = request.params as { id: string };
		try {
			const project = await ProjectService.getById(id, request.user.id);
			if (!project)
				return reply.status(404).send({ error: "Projet non trouvé" });
			return { data: project };
		} catch (error: any) {
			return reply.status(500).send({ error: error.message });
		}
	});

	fastify.post("/projects", async (request: any, reply) => {
		const { category, chat_state } = request.body as any;
		try {
			const newProject = await ProjectService.create({
				category,
				chat_state,
				user_id: request.user.id,
			});
			return reply.status(201).send({ data: newProject });
		} catch (error: any) {
			return reply.status(500).send({ error: error.message });
		}
	});

	fastify.patch("/projects/:id", async (request: any, reply) => {
		const { id } = request.params as { id: string };
		const { chat_state, status } = request.body as any;
		try {
			const updatedProject = await ProjectService.update(id, request.user.id, {
				chat_state,
				status,
			});
			return { data: updatedProject };
		} catch (error: any) {
			return reply
				.status(403)
				.send({ error: "Action non autorisée sur ce projet" });
		}
	});

	fastify.delete("/projects/:id", async (request: any, reply) => {
		const { id } = request.params as { id: string };
		try {
			await ProjectService.delete(id, request.user.id);
			return reply.status(204).send();
		} catch (error: any) {
			return reply
				.status(403)
				.send({ error: "Impossible de supprimer ce projet" });
		}
	});

	fastify.post("/projects/:id/analyze", async (request: any, reply) => {
		const { id } = request.params as { id: string };
		try {
			const aiResult = await ProjectService.analyze(
				id,
				request.user.id,
				request.body,
			);
			return { data: aiResult };
		} catch (error: any) {
			return reply.status(500).send({ error: error.message });
		}
	});

	fastify.post("/projects/:id/upload", async (request: any, reply) => {
		const { id } = request.params;
		const data = await request.file();

		if (!data) {
			return reply.status(400).send({ error: "Aucun fichier détecté" });
		}

		try {
			const buffer = await data.toBuffer();

			const fileObject = await ProjectService.uploadProjectFile(
				id,
				request.user.id,
				buffer,
				data.filename,
				data.mimetype,
				buffer.length,
				fastify.config.BACKEND_URL,
			);

			return {
				data: {
					file: fileObject,
				},
			};
		} catch (error: any) {
			request.log.error(error);
			return reply.status(500).send({ error: "Erreur lors de l'upload" });
		}
	});

	fastify.get(
		"/projects/:projectId/files/:fileId/view",
		async (request: any, reply) => {
			const { projectId, fileId } = request.params;

			try {
				const { buffer, mimeType } = await ProjectService.getFileStream(
					projectId,
					fileId,
					request.user.id,
				);

				return reply
					.type(mimeType)
					.header("Cache-Control", "public, max-age=3600")
					.send(buffer);
			} catch (error: any) {
				request.log.error(error);
				return reply.status(403).send({ error: "Accès refusé" });
			}
		},
	);
}
