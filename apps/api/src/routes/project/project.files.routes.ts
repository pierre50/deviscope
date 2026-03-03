import type { FastifyInstance } from "fastify";
import {
	guardAuthenticated,
	guardFileOwnership,
	guardProjectFileQuota,
	guardProjectOwnership,
} from "@/routes/guards/project.guards";
import { ProfileService } from "@/services/profile.service";
import { ProjectService } from "@/services/project";

export async function projectFilesRoutes(fastify: FastifyInstance) {
	const projectService = new ProjectService(fastify);
	const profileService = new ProfileService(fastify);

	/**
	 * POST /:id/upload - Uploader un fichier
	 */
	fastify.post<{ Params: { id: string } }>(
		"/:id/upload",
		async (request, reply) => {
			const data = await request.file();

			if (!data)
				return reply.status(400).send({ error: "Aucun fichier détecté" });

			const projectId = request.params.id;
			const groupId = (data.fields?.groupId as any)?.value || null;

			try {
				const { project, userId, sessionId } = await guardProjectOwnership(
					request,
					reply,
					projectService,
					projectId,
				);

				await guardProjectFileQuota(
					request,
					reply,
					projectService,
					profileService,
					projectId,
					{
						name: data.filename,
						size: data.file.bytesRead,
						type: data.mimetype,
					},
					groupId,
				);

				const buffer = await data.toBuffer();

				const fileObject = await projectService.files.uploadProjectFile(
					project,
					userId,
					sessionId,
					buffer,
					data.filename,
					data.mimetype,
					buffer.length,
					groupId,
				);

				return { data: { file: fileObject } };
			} catch (error: any) {
				if (error.statusCode) return error;
				request.log.error(error);
				return reply.status(error.statusCode || 500).send({
					error: error.message || "Erreur lors de l'upload",
				});
			}
		},
	);

	/**
	 * DELETE /:id/documents/:fileId - Supprimer un fichier
	 */
	fastify.delete("/:id/documents/:fileId", async (request, reply) => {
		const { id: projectId, fileId } = request.params as {
			id: string;
			fileId: string;
		};

		try {
			const { project, userId, sessionId } = await guardFileOwnership(
				request,
				reply,
				projectService,
				projectId,
				fileId,
			);

			await projectService.files.deleteProjectFile(
				project.id,
				fileId,
				userId,
				sessionId,
			);

			return {
				data: { success: true, message: "Fichier supprimé avec succès" },
			};
		} catch (error: any) {
			if (error.statusCode) return error;
			request.log.error(error);
			return reply.status(error.statusCode || 500).send({
				error: error.message || "Erreur lors de la suppression",
			});
		}
	});

	/**
	 * GET /:projectId/files/:fileId/view - Visualiser un fichier
	 */
	fastify.get("/:projectId/files/:fileId/view", async (request, reply) => {
		const { projectId, fileId } = request.params as {
			projectId: string;
			fileId: string;
		};

		try {
			const { project } = await guardFileOwnership(
				request,
				reply,
				projectService,
				projectId,
				fileId,
			);

			const { buffer, mimeType } = await projectService.files.getFileStream(
				project.id,
				fileId,
			);

			return reply
				.type(mimeType)
				.header("Cache-Control", "public, max-age=3600")
				.send(buffer);
		} catch (error: any) {
			if (error.statusCode) return error;
			request.log.error(error);
			return reply.status(403).send({ error: "Accès refusé" });
		}
	});

	/**
	 * GET /:id/files - Lister les fichiers d'un projet
	 */
	fastify.get<{ Params: { id: string } }>(
		"/:id/files",
		async (request, reply) => {
			try {
				const { userId } = guardAuthenticated(request, reply);
				const files = await projectService.files.getProjectFiles(
					request.params.id,
					userId,
				);
				return reply.status(200).send({ data: files });
			} catch (error: any) {
				if (error.statusCode) return error;
				fastify.log.error(
					`Error fetching files for project ${request.params.id}:`,
					error,
				);
				return reply.status(403).send({ error: error.message });
			}
		},
	);
}
