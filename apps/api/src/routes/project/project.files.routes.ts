import type { MultipartValue } from "@fastify/multipart";
import type { FastifyInstance } from "fastify";
import {
	guardAuthenticated,
	guardFileOwnership,
	guardProjectFileQuota,
	guardProjectOwnership,
} from "@/routes/guards/project.guards";
import { ProfileService } from "@/services/profile.service";
import { ProjectService } from "@/services/project";
import { getErrorMessage } from "@/utils/utils";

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
			const groupId =
				(data.fields?.groupId as MultipartValue<string> | undefined)?.value ??
				null;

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
			} catch (error: unknown) {
				return reply.status(500).send({ error: getErrorMessage(error) });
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
		} catch (error: unknown) {
			return reply.status(500).send({ error: getErrorMessage(error) });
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
		} catch (error: unknown) {
			return reply.status(500).send({ error: getErrorMessage(error) });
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
			} catch (error: unknown) {
				return reply.status(500).send({ error: getErrorMessage(error) });
			}
		},
	);
}
