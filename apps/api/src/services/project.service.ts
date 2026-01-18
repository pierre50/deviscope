import crypto from "node:crypto";
import {
	type Project,
	type ProjectFile,
	type ProjectListItem,
	validateProjectFile,
} from "@deviscope/shared";
import type { FastifyInstance } from "fastify";
import { mapToCamel } from "@/utils/mapping";
import { CreditsService } from "./credits.service";

export class ProjectService {
	private creditsService: CreditsService;

	constructor(private fastify: FastifyInstance) {
		this.creditsService = new CreditsService(fastify);
	}
	async getAll(userId: string) {
		const { data: projects, error } = await this.fastify.supabase
			.from("projects")
			.select("id, status, name, created_at")
			.eq("user_id", userId)
			.neq("status", "archived")
			.order("created_at", { ascending: false })
			.limit(50);

		if (error) throw error;
		return mapToCamel<ProjectListItem[]>(projects);
	}

	async getArchived(userId: string) {
		const { data: projects, error } = await this.fastify.supabase
			.from("projects")
			.select("id, status, name, created_at")
			.eq("user_id", userId)
			.eq("status", "archived")
			.order("created_at", { ascending: false });

		if (error) throw error;
		return mapToCamel<ProjectListItem[]>(projects);
	}

	async getById(id: string, userId: string) {
		const { data, error } = await this.fastify.supabase
			.from("projects")
			.select(`
                *,
               	files:project_files(
					id,
					name,
					url,
					type,
					size,
					status,
					created_at,
					project_id
            	)
            `)
			.eq("id", id)
			.eq("user_id", userId)
			.single();

		if (error) throw error;
		return mapToCamel<Project>(data);
	}

	async create(payload: { name?: string; chatState?: any; userId: string }) {
		const { data, error } = await this.fastify.supabase
			.from("projects")
			.insert({
				category: "toto",
				name: payload.name,
				chat_state: payload.chatState,
				user_id: payload.userId,
			})
			.select()
			.single();

		if (error) throw error;

		return mapToCamel<Project>(data);
	}

	async update(
		id: string,
		userId: string,
		payload: { name?: string; chatState?: any; status?: string },
	) {
		const { name, chatState, status } = payload;

		const updateData: any = {};
		if (name !== undefined) updateData.name = name;
		if (chatState !== undefined) updateData.chat_state = chatState;
		if (status !== undefined) updateData.status = status;

		if (Object.keys(updateData).length === 0) return null;

		const { data, error } = await this.fastify.supabase
			.from("projects")
			.update(updateData)
			.eq("id", id)
			.eq("user_id", userId)
			.select()
			.single();

		if (error) throw error;
		return mapToCamel<Project>(data);
	}

	async delete(id: string, userId: string) {
		const { data: filesToDelete } = await this.fastify.supabase
			.from("project_files")
			.select("storage_path")
			.eq("project_id", id)
			.eq("user_id", userId);

		const { error: deleteError } = await this.fastify.supabase
			.from("projects")
			.delete()
			.eq("id", id)
			.eq("user_id", userId);

		if (deleteError) throw deleteError;

		if (filesToDelete && filesToDelete.length > 0) {
			const paths = filesToDelete.map((f) => f.storage_path);

			const { error: storageError } = await this.fastify.supabase.storage
				.from("project-files")
				.remove(paths);

			if (storageError) {
				this.fastify.log.error(
					storageError,
					"Erreur lors de la suppression des fichiers storage",
				);
			}
		}

		return true;
	}

	async analyze(id: string, userId: string, payload: any) {
		const project = await this.getById(id, userId);
		if (!project) throw new Error("Projet non trouvé ou accès refusé");

		try {
			await this.creditsService.useCredits(
				userId,
				1,
				`Analyse du projet: ${id}`,
			);
		} catch (error: any) {
			if (error.message === "INSUFFICIENT_CREDITS") {
				const creditError = new Error("Pas assez de crédits");
				(creditError as any).statusCode = 402;
				throw creditError;
			}
			throw error;
		}

		this.fastify.log.info(
			{ id, userId },
			"🚀 Crédit débité, début de l'analyse",
		);

		await new Promise((resolve) => setTimeout(resolve, 2500));

		return {
			messages: [
				{
					role: "bot",
					type: "text",
					content: "Analyse terminée ! J'ai passé au crible vos documents.",
				},
				{
					role: "bot",
					type: "file",
					content: "Voici votre rapport d'expertise détaillé au format PDF.",
					fileData: {
						name: "Expertise_Technique.pdf",
						type: "application/pdf",
						size: 102400,
						url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
					},
				},
				{
					role: "bot",
					type: "text",
					content:
						"En résumé : Le devis est conforme, mais j'ai noté une incohérence sur les prix des matériaux au m².",
				},
			],
		};
	}

	async uploadProjectFile(
		projectId: string,
		userId: string,
		file: Buffer,
		fileName: string,
		mimeType: string,
		size: number,
		baseUrl: string,
	) {
		const project = await this.getById(projectId, userId);
		if (!project) throw new Error("Projet non trouvé ou accès refusé");

		const validation = validateProjectFile(
			{ name: fileName, size, type: mimeType },
			project.files || [],
		);

		if (!validation.isValid) {
			const err = new Error(validation.error);
			(err as any).statusCode = 400;
			throw err;
		}

		const fileId = crypto.randomUUID();
		const safeFileName = fileName.replace(/[^a-z0-9.]/gi, "_").toLowerCase();
		const filePath = `${userId}/${projectId}/${fileId}_${safeFileName}`;

		const { error: uploadError } = await this.fastify.supabase.storage
			.from("project-files")
			.upload(filePath, file, { contentType: mimeType, upsert: false });

		if (uploadError) throw uploadError;

		const cleanBaseUrl = baseUrl.replace(/\/$/, "");
		const proxyUrl = `${cleanBaseUrl}/api/projects/${projectId}/files/${fileId}/view`;

		const { data: dbFile, error: dbError } = await this.fastify.supabase
			.from("project_files")
			.insert({
				id: fileId,
				project_id: projectId,
				user_id: userId,
				name: fileName,
				url: proxyUrl,
				type: mimeType,
				size: size,
				storage_path: filePath,
			})
			.select("id, name, url, type, size, status, created_at, project_id")
			.single();

		if (dbError) throw dbError;
		return mapToCamel<ProjectFile>(dbFile);
	}

	async getFileStream(projectId: string, fileId: string, userId: string) {
		const { data: dbFile, error: dbError } = await this.fastify.supabase
			.from("project_files")
			.select("storage_path, type")
			.eq("id", fileId)
			.eq("project_id", projectId)
			.eq("user_id", userId)
			.single();

		if (dbError || !dbFile) {
			throw new Error("Fichier non trouvé ou accès refusé");
		}

		const { data, error: storageError } = await this.fastify.supabase.storage
			.from("project-files")
			.download(dbFile.storage_path);

		if (storageError) throw storageError;

		const buffer = Buffer.from(await data.arrayBuffer());

		return {
			buffer,
			mimeType: dbFile.type,
		};
	}
}
