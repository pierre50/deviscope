import crypto from "node:crypto";
import type { ExtractedContent, Message, ProjectFile } from "@deviscope/shared";
import type { FastifyInstance } from "fastify";
import { fromBuffer } from "pdf2pic";
import { optimizeImage } from "@/utils/image";
import { mapToCamel } from "@/utils/mapping";
import { verifyProjectOwnership } from "./helpers";

export class ProjectFilesService {
	constructor(protected fastify: FastifyInstance) {}

	async getFileById(
		projectId: string,
		fileId: string,
	): Promise<ProjectFile | null> {
		const { data, error } = await this.fastify.supabase
			.from("project_files")
			.select("*")
			.eq("id", fileId)
			.eq("project_id", projectId)
			.single();

		if (error) {
			if (error.code === "PGRST116") return null;
			throw error;
		}
		return mapToCamel<ProjectFile>(data);
	}

	async getProjectFiles(
		projectId: string,
		userId: string,
	): Promise<ProjectFile[]> {
		await verifyProjectOwnership(projectId, userId, null, this.fastify);

		const { data, error } = await this.fastify.supabase
			.from("project_files")
			.select("*")
			.eq("project_id", projectId)
			.order("created_at", { ascending: false });

		if (error) throw error;
		return mapToCamel<ProjectFile[]>(data);
	}

	async getFilesByProjectId(projectId: string): Promise<ProjectFile[]> {
		const { data, error } = await this.fastify.supabase
			.from("project_files")
			.select("id, name, size, type, status, created_at, project_id, group_id")
			.eq("project_id", projectId);

		if (error) throw error;
		return mapToCamel<ProjectFile[]>(data);
	}

	async uploadProjectFile(
		project: any,
		userId: string | null,
		sessionId: string,
		file: Buffer,
		fileName: string,
		mimeType: string,
		size: number,
		groupId: string | null,
	): Promise<ProjectFile> {
		const fileId = crypto.randomUUID();
		const safeFileName = fileName.replace(/[^a-z0-9.]/gi, "_").toLowerCase();
		const storagePath = userId
			? `${userId}/${project.id}/${fileId}_${safeFileName}`
			: `sessions/${sessionId}/${project.id}/${fileId}_${safeFileName}`;

		const { error: uploadError } = await this.fastify.supabase.storage
			.from("project-files")
			.upload(storagePath, file, { contentType: mimeType, upsert: false });

		if (uploadError) throw uploadError;

		const proxyUrl = `/projects/${project.id}/files/${fileId}/view`;

		const { data: dbFile, error: dbError } = await this.fastify.supabase
			.from("project_files")
			.insert({
				id: fileId,
				project_id: project.id,
				user_id: userId,
				session_id: sessionId,
				name: fileName,
				url: proxyUrl,
				type: mimeType,
				size,
				group_id: groupId,
				storage_path: storagePath,
			})
			.select("*")
			.single();

		if (dbError) throw dbError;
		return mapToCamel<ProjectFile>(dbFile);
	}

	async deleteProjectFile(
		projectId: string,
		fileId: string,
		userId: string | null,
		sessionId: string,
	) {
		let fileQuery = this.fastify.supabase
			.from("project_files")
			.select("id, storage_path")
			.eq("id", fileId)
			.eq("project_id", projectId);

		if (userId) {
			fileQuery = fileQuery.eq("user_id", userId);
		} else {
			fileQuery = fileQuery.eq("session_id", sessionId).is("user_id", null);
		}

		const { data: file, error: fetchError } = await fileQuery.single();

		if (fetchError || !file) {
			const err = new Error("Fichier non trouvé ou accès refusé");
			(err as any).statusCode = 404;
			throw err;
		}

		const { error: storageError } = await this.fastify.supabase.storage
			.from("project-files")
			.remove([file.storage_path]);

		if (storageError)
			this.fastify.log.error(`Erreur Storage: ${storageError.message}`);

		const { error: dbError } = await this.fastify.supabase
			.from("project_files")
			.delete()
			.eq("id", fileId)
			.eq("project_id", projectId);

		if (dbError) throw dbError;
		return { success: true };
	}

	async getFileStream(projectId: string, fileId: string) {
		const { data: dbFile, error } = await this.fastify.supabase
			.from("project_files")
			.select("storage_path, type")
			.eq("id", fileId)
			.eq("project_id", projectId)
			.single();

		if (error || !dbFile) throw new Error("Fichier non trouvé ou accès refusé");

		const { data, error: storageError } = await this.fastify.supabase.storage
			.from("project-files")
			.download(dbFile.storage_path);

		if (storageError) throw storageError;

		return {
			buffer: Buffer.from(await data.arrayBuffer()),
			mimeType: dbFile.type,
		};
	}
}
