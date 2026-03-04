import type { Message } from "@deviscope/shared";
import type { FastifyInstance } from "fastify";

export async function newMessage(
	projectId: string,
	payload: Partial<Message>,
	fastify: FastifyInstance,
): Promise<Message> {
	const message = {
		groupId: payload.groupId,
		content: payload.content,
		metadata: payload.metadata,
		role: "bot",
		type: "text",
		stepId: "ANALYZE_CONFIRM",
	} as Message;

	const { data } = await fastify.supabase
		.from("project_messages")
		.insert({
			id: message.id ?? crypto.randomUUID(),
			project_id: projectId,
			group_id: message.groupId,
			role: message.role,
			type: message.type ?? "text",
			content: message.content,
			metadata: message.metadata ?? null,
			step_id: message.stepId ?? null,
		})
		.select()
		.single();

	return data;
}
