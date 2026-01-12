import { supabase } from "../lib/supabase";

export const ProjectService = {
	async getAll(userId: string) {
		const { data, error } = await supabase.client
			.from("projects")
			.select("*")
			.eq("user_id", userId)
			.order("created_at", { ascending: false })
			.limit(50);

		if (error) throw error;
		return data;
	},

	async getById(id: string, userId: string) {
		const { data, error } = await supabase.client
			.from("projects")
			.select(`
                *,
                files:project_files(*)
            `)
			.eq("id", id)
			.eq("user_id", userId)
			.single();

		if (error) throw error;
		return data;
	},

	async create(payload: {
		category: string;
		chat_state: any;
		user_id: string;
	}) {
		const { data, error } = await supabase.client
			.from("projects")
			.insert([payload])
			.select()
			.single();

		if (error) throw error;
		return data;
	},

	async update(id: string, userId: string, updates: any) {
		if (Object.keys(updates).length === 0) return null;

		const { data, error } = await supabase.client
			.from("projects")
			.update(updates)
			.eq("id", id)
			.eq("user_id", userId)
			.select()
			.single();

		if (error) throw error;
		return data;
	},

	async delete(id: string, userId: string) {
		const { data: filesToDelete } = await supabase.client
			.from("project_files")
			.select("storage_path")
			.eq("project_id", id)
			.eq("user_id", userId);

		const { error: deleteError } = await supabase.client
			.from("projects")
			.delete()
			.eq("id", id)
			.eq("user_id", userId);

		if (deleteError) throw deleteError;

		if (filesToDelete && filesToDelete.length > 0) {
			const paths = filesToDelete.map((f) => f.storage_path);

			const { error: storageError } = await supabase.client.storage
				.from("project-files")
				.remove(paths);

			if (storageError) {
				console.error(
					"Erreur lors de la suppression des fichiers storage:",
					storageError,
				);
			}
		}

		return true;
	},

	async analyze(id: string, userId: string, payload: any) {
		const project = await this.getById(id, userId);
		if (!project) throw new Error("Projet non trouvé ou accès refusé");

		console.log(
			`🤖 Simulation IA pour le projet ${id} de l'utilisateur ${userId}`,
			payload,
		);

		await new Promise((resolve) => setTimeout(resolve, 2500));

		const aiResponse = {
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

		return aiResponse;
	},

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

		const allowedTypes = [
			"application/pdf",
			"image/jpeg",
			"image/png",
			"image/webp",
		];
		if (!allowedTypes.includes(mimeType)) {
			const err = new Error(
				"Format de fichier non autorisé (PDF, JPG, PNG uniquement)",
			);
			(err as any).statusCode = 400;
			throw err;
		}

		const MAX_SIZE = 10 * 1024 * 1024;
		if (size > MAX_SIZE) {
			const err = new Error("Le fichier est trop lourd (max 10Mo)");
			(err as any).statusCode = 400;
			throw err;
		}

		const currentFilesCount = project.files?.length || 0;
		if (currentFilesCount >= 10) {
			const err = new Error("Limite de 10 fichiers atteinte pour ce projet");
			(err as any).statusCode = 400;
			throw err;
		}

		const fileId = crypto.randomUUID();
		const safeFileName = fileName.replace(/[^a-z0-9.]/gi, "_").toLowerCase();
		const filePath = `${userId}/${projectId}/${fileId}_${safeFileName}`;

		const { error: uploadError } = await supabase.client.storage
			.from("project-files")
			.upload(filePath, file, { contentType: mimeType, upsert: false });

		if (uploadError) throw uploadError;

		const cleanBaseUrl = baseUrl.replace(/\/$/, ""); // On enlève le slash final au cas où
		const proxyUrl = `${cleanBaseUrl}/api/projects/${projectId}/files/${fileId}/view`;

		const { data: dbFile, error: dbError } = await supabase.client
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
			.select()
			.single();

		if (dbError) throw dbError;
		return dbFile;
	},

	async getFileStream(projectId: string, fileId: string, userId: string) {
		const { data: dbFile, error: dbError } = await supabase.client
			.from("project_files")
			.select("storage_path, type")
			.eq("id", fileId)
			.eq("project_id", projectId)
			.eq("user_id", userId)
			.single();

		if (dbError || !dbFile) {
			throw new Error("Fichier non trouvé ou accès refusé");
		}

		const { data, error: storageError } = await supabase.client.storage
			.from("project-files")
			.download(dbFile.storage_path);

		if (storageError) throw storageError;

		const buffer = Buffer.from(await data.arrayBuffer());

		return {
			buffer,
			mimeType: dbFile.type,
		};
	},
};
