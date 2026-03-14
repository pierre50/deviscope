import type { Project, ProjectListItem, StepId } from "@deviscope/shared";
import type { FastifyInstance } from "fastify";
import { mapToCamel } from "@/utils/mapping";

export class ProjectCoreService {
	constructor(private fastify: FastifyInstance) {}

	async getAll(userId: string): Promise<ProjectListItem[]> {
		const { data, error } = await this.fastify.supabase
			.from("projects")
			.select("id, status, name, created_at, current_step")
			.eq("user_id", userId)
			.order("created_at", { ascending: false })
			.limit(50);

		if (error) throw error;
		return mapToCamel<ProjectListItem[]>(data);
	}

	async getById(id: string): Promise<Project> {
		const { data, error } = await this.fastify.supabase
			.from("projects")
			.select("*")
			.eq("id", id)
			.single();

		if (error) throw error;
		return mapToCamel<Project>(data);
	}

	async create(payload: {
		name?: string;
		currentStep?: StepId;
		activeGroupId?: string;
		zipCode?: string;
		userId: string | null;
		sessionId: string;
	}): Promise<Project> {
		const { data, error } = await this.fastify.supabase
			.from("projects")
			.insert({
				category: "building",
				name: payload.name,
				zip_code: payload.zipCode,
				active_group_id: payload.activeGroupId,
				current_step: payload.currentStep,
				user_id: payload.userId,
				session_id: payload.sessionId,
			})
			.select("*")
			.single();

		if (error) throw error;
		return mapToCamel<Project>(data);
	}

	async update(
		id: string,
		userId: string | null,
		sessionId: string,
		payload: {
			zipCode?: string;
			name?: string;
			currentStep?: StepId;
			activeGroupId?: string;
			status?: string;
		},
	): Promise<Project | null> {
		const { data: current, error: fetchError } = await this.fastify.supabase
			.from("projects")
			.select("id, zip_code")
			.eq("id", id)
			.single();

		if (fetchError || !current) throw new Error("Projet introuvable");

		const updateData: {
			current_step?: StepId;
			active_group_id?: string;
			status?: string;
			zip_code?: string;
			name?: string;
		} = {};
		if (payload.currentStep !== undefined)
			updateData.current_step = payload.currentStep;
		if (payload.activeGroupId !== undefined)
			updateData.active_group_id = payload.activeGroupId;
		if (payload.status !== undefined) updateData.status = payload.status;
		if (payload.zipCode !== undefined) updateData.zip_code = payload.zipCode;
		if (payload.name !== undefined) updateData.name = payload.name;

		if (Object.keys(updateData).length === 0) return null;

		let query = this.fastify.supabase
			.from("projects")
			.update(updateData)
			.eq("id", id);

		if (userId) {
			query = query.eq("user_id", userId);
		} else {
			query = query.eq("session_id", sessionId).is("user_id", null);
		}

		const { data, error } = await query.select("*").single();
		if (error) throw error;
		return mapToCamel<Project>(data);
	}

	async delete(
		id: string,
		userId: string | null,
		sessionId: string,
	): Promise<boolean> {
		let fileQuery = this.fastify.supabase
			.from("project_files")
			.select("storage_path")
			.eq("project_id", id);

		if (userId) {
			fileQuery = fileQuery.eq("user_id", userId);
		} else {
			fileQuery = fileQuery.eq("session_id", sessionId).is("user_id", null);
		}

		const { data: filesToDelete } = await fileQuery;

		if (filesToDelete?.length) {
			const paths = filesToDelete.map((f) => f.storage_path);
			const { error: storageError } = await this.fastify.supabase.storage
				.from("project-files")
				.remove(paths);
			if (storageError)
				this.fastify.log.error(storageError, "Erreur Storage delete projet");
		}

		let deleteQuery = this.fastify.supabase
			.from("projects")
			.delete()
			.eq("id", id);

		if (userId) {
			deleteQuery = deleteQuery.eq("user_id", userId);
		} else {
			deleteQuery = deleteQuery.eq("session_id", sessionId).is("user_id", null);
		}

		const { error } = await deleteQuery;
		if (error) throw error;
		return true;
	}

	async deleteSessionProjects(sessionId: string) {
		const { data: projects } = await this.fastify.supabase
			.from("projects")
			.select("id")
			.eq("session_id", sessionId)
			.is("user_id", null);

		if (!projects?.length) return { deletedCount: 0 };

		for (const project of projects) {
			try {
				await this.delete(project.id, null, sessionId);
			} catch (err) {
				this.fastify.log.error(err, `Failed to delete project ${project.id}`);
			}
		}

		return { deletedCount: projects.length };
	}

	async countByUserId(userId: string): Promise<number> {
		const { count, error } = await this.fastify.supabase
			.from("projects")
			.select("*", { count: "exact", head: true })
			.eq("user_id", userId);

		if (error) throw error;
		return count || 0;
	}

	async countBySession(sessionId: string): Promise<number> {
		const { count } = await this.fastify.supabase
			.from("projects")
			.select("*", { count: "exact", head: true })
			.eq("session_id", sessionId)
			.is("user_id", null);
		return count || 0;
	}

	async migrateSessionToUser(
		sessionId: string,
		userId: string,
		projectId: string,
	): Promise<Project> {
		const { data: project } = await this.fastify.supabase
			.from("projects")
			.select("id")
			.eq("id", projectId)
			.eq("session_id", sessionId)
			.is("user_id", null)
			.single();

		if (!project)
			throw new Error("Projet non trouvé ou n'appartient pas à cette session");

		await this.fastify.supabase
			.from("projects")
			.update({ user_id: userId })
			.eq("id", project.id)
			.eq("session_id", sessionId)
			.is("user_id", null);

		const { data: files } = await this.fastify.supabase
			.from("project_files")
			.select("id, storage_path")
			.eq("project_id", project.id)
			.eq("session_id", sessionId)
			.is("user_id", null);

		if (files?.length) {
			for (const file of files) {
				const oldPath = file.storage_path;
				const newPath = oldPath.replace(`sessions/${sessionId}/`, `${userId}/`);

				const { data: fileContent } = await this.fastify.supabase.storage
					.from("projects-files")
					.download(oldPath);

				if (fileContent) {
					await this.fastify.supabase.storage
						.from("projects")
						.upload(newPath, fileContent, { upsert: true });
				}

				await this.fastify.supabase
					.from("project_files")
					.update({ user_id: userId, session_id: null, storage_path: newPath })
					.eq("id", file.id);

				await this.fastify.supabase.storage.from("projects").remove([oldPath]);
			}
		}

		return mapToCamel<Project>({ ...project, user_id: userId });
	}
}
