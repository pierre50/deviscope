import type { Project } from "@deviscope/shared";
import type { FastifyInstance } from "fastify";
import { mapToCamel } from "@/utils/mapping";

export async function verifyProjectOwnership(
	projectId: string,
	userId: string,
	select: string | null,
	fastify: FastifyInstance,
): Promise<Project> {
	const { data, error } = await fastify.supabase
		.from("projects")
		.select(select ?? "id")
		.eq("id", projectId)
		.eq("user_id", userId)
		.single();

	if (error || !data) throw new Error("Project not found or unauthorized");
	return mapToCamel<Project>(data);
}

export async function getFileStream(
	projectId: string,
	fileId: string,
	fastify: FastifyInstance,
) {
	const { data: dbFile, error: dbError } = await fastify.supabase
		.from("project_files")
		.select("storage_path, type")
		.eq("id", fileId)
		.eq("project_id", projectId)
		.single();

	if (dbError || !dbFile) {
		throw new Error("Fichier non trouvé ou accès refusé");
	}

	const { data, error: storageError } = await fastify.supabase.storage
		.from("project-files")
		.download(dbFile.storage_path);

	if (storageError) throw new Error(storageError.message);

	const buffer = Buffer.from(await data.arrayBuffer());

	return {
		buffer,
		mimeType: dbFile.type,
	};
}
