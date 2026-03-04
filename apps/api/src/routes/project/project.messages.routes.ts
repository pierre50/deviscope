import type { Message } from "@deviscope/shared";
import type { FastifyInstance } from "fastify";
import {
	guardAuthenticated,
	guardProjectOwnership,
} from "@/routes/guards/project.guards";
import { ProjectService } from "@/services/project";

type CreateMessageBody = Omit<Message, "id"> & { id?: string };
type UpdateMessageBody = Partial<Pick<Message, "content" | "metadata">>;

export async function projectMessagesRoutes(fastify: FastifyInstance) {
	const projectService = new ProjectService(fastify);

	/**
	 * GET /:id/messages - Lister les messages d'un projet
	 */
	fastify.get<{ Params: { id: string } }>(
		"/:id/messages",
		async (request, reply) => {
			try {
				guardAuthenticated(request, reply);
				await guardProjectOwnership(
					request,
					reply,
					projectService,
					request.params.id,
				);

				const messages = await projectService.messages.getByProject(
					request.params.id,
				);
				return reply.status(200).send({ data: messages });
			} catch (error: any) {
				if (error.statusCode) return error;
				return reply.status(500).send({ error: error.message });
			}
		},
	);

	/**
	 * POST /:id/messages - Créer un message
	 */
	fastify.post<{ Params: { id: string }; Body: CreateMessageBody }>(
		"/:id/messages",
		async (request, reply) => {
			try {
				const { userId } = guardAuthenticated(request, reply);
				await guardProjectOwnership(
					request,
					reply,
					projectService,
					request.params.id,
				);

				const message = await projectService.messages.create(
					request.params.id,
					request.body,
					userId,
				);
				return reply.status(201).send({ data: message });
			} catch (error: any) {
				if (error.statusCode) return error;
				return reply.status(500).send({ error: error.message });
			}
		},
	);

	/**
	 * PATCH /:id/messages/:messageId - Mettre à jour un message
	 */
	fastify.patch<{
		Params: { id: string; messageId: string };
		Body: UpdateMessageBody;
	}>("/:id/messages/:messageId", async (request, reply) => {
		try {
			guardAuthenticated(request, reply);
			await guardProjectOwnership(
				request,
				reply,
				projectService,
				request.params.id,
			);

			const message = await projectService.messages.update(
				request.params.messageId,
				request.body,
			);
			return reply.status(200).send({ data: message });
		} catch (error: any) {
			if (error.statusCode) return error;
			return reply.status(500).send({ error: error.message });
		}
	});

	/**
	 * DELETE /:id/messages/:messageId - Supprimer un message
	 */
	fastify.delete<{ Params: { id: string; messageId: string } }>(
		"/:id/messages/:messageId",
		async (request, reply) => {
			try {
				guardAuthenticated(request, reply);
				await guardProjectOwnership(
					request,
					reply,
					projectService,
					request.params.id,
				);

				await projectService.messages.delete(request.params.messageId);
				return reply.status(204).send();
			} catch (error: any) {
				if (error.statusCode) return error;
				return reply.status(500).send({ error: error.message });
			}
		},
	);
}
