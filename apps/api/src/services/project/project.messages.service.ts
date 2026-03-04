import type { Message } from "@deviscope/shared";
import type { FastifyInstance } from "fastify";
import { mapToCamel } from "@/utils/mapping";

export class ProjectMessagesService {
	constructor(private fastify: FastifyInstance) {}

	async getByProject(projectId: string): Promise<Message[]> {
		const { data, error } = await this.fastify.supabase
			.from("project_messages")
			.select("*")
			.eq("project_id", projectId)
			.order("created_at", { ascending: true });

		if (error) throw error;
		return mapToCamel<Message[]>(data);
	}

	async getByGroup(projectId: string, groupId: string): Promise<Message[]> {
		const { data, error } = await this.fastify.supabase
			.from("project_messages")
			.select("*")
			.eq("project_id", projectId)
			.eq("group_id", groupId)
			.order("created_at", { ascending: true });

		if (error) throw error;
		return mapToCamel<Message[]>(data);
	}

	async create(
		projectId: string,
		message: Omit<Message, "id"> & { id?: string },
		userId?: string,
	): Promise<Message> {
		const { data, error } = await this.fastify.supabase
			.from("project_messages")
			.insert({
				id: message.id ?? crypto.randomUUID(),
				project_id: projectId,
				group_id: message.groupId,
				role: message.role,
				type: message.type ?? "text",
				content: message.content,
				metadata: message.metadata ?? null,
				created_at: message.createdAt ?? new Date().toISOString(),
				step_id: message.stepId ?? null,
				file_data: message.fileData ?? null,
				value: message.value ?? null,
				description: message.description ?? null,
			})
			.select()
			.single();

		if (error) throw error;

		await this.syncZipCode(projectId, message, userId);

		return mapToCamel<Message>(data);
	}

	private async syncZipCode(
		projectId: string,
		message: Omit<Message, "id"> & { id?: string },
		userId?: string,
	): Promise<void> {
		let zipCode: string | null = null;

		if (
			message.stepId === "LOCATION_CHECK" &&
			message.value === "CURRENT_LOCATION"
		) {
			if (!userId) return;
			const { data: profile } = await this.fastify.supabase
				.from("profiles")
				.select("zip_code")
				.eq("id", userId)
				.single();

			zipCode = profile?.zip_code ?? null;
		} else if (message.stepId === "LOCATION_UPDATE") {
			zipCode = message.content ?? null;
		}

		if (!zipCode) return;

		await this.fastify.supabase
			.from("projects")
			.update({ zip_code: zipCode })
			.eq("id", projectId);
	}

	async update(
		messageId: string,
		patch: Partial<Pick<Message, "content" | "metadata">>,
	): Promise<Message> {
		const { data, error } = await this.fastify.supabase
			.from("project_messages")
			.update({
				...(patch.content !== undefined && { content: patch.content }),
				...(patch.metadata !== undefined && { metadata: patch.metadata }),
			})
			.eq("id", messageId)
			.select()
			.single();

		if (error) throw error;
		return mapToCamel<Message>(data);
	}

	async delete(messageId: string): Promise<void> {
		const { error } = await this.fastify.supabase
			.from("project_messages")
			.delete()
			.eq("id", messageId);

		if (error) throw error;
	}

	async deleteByProject(projectId: string): Promise<void> {
		const { error } = await this.fastify.supabase
			.from("project_messages")
			.delete()
			.eq("project_id", projectId);

		if (error) throw error;
	}
}
