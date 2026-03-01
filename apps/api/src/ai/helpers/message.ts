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
		id: crypto.randomUUID(),
		role: "bot",
		type: "text",
		stepId: "ANALYZE_CONFIRM",
	} as Message;

	await fastify.supabase.rpc("append_chat_message", {
		p_project_id: projectId,
		p_new_msg: message,
	});
	return message;
}
