import crypto from "node:crypto";
import type {
	ChatState,
	Message,
	Project,
	ProjectFile,
	ProjectListItem,
	StepId,
} from "@deviscope/shared";
import { validateProjectFile } from "@deviscope/shared";
import type { FastifyInstance } from "fastify";
import { mapToCamel } from "@/utils/mapping";
import { CreditsService } from "./credits.service";
import { AIService } from "./openai.service";

const FAKE_DATA = {
	breakdown: {
		details_generaux: [
			{
				item: "Réparation de l'infiltration",
				remarque:
					"Dépend de l'origine de l'infiltration (toiture, gouttière, etc.).",
				estimation_paliers: "1500€ - 3000€",
			},
			{
				item: "Traitement des murs",
				remarque: "Nettoyage et traitement anti-moisissure.",
				estimation_paliers: "1000€ - 2000€",
			},
			{
				item: "Réfection des finitions",
				remarque: "Reprise de l'enduit et peinture.",
				estimation_paliers: "500€ - 2000€",
			},
		],
		total_ttc_probable: 4500,
		fourchette_estimation: {
			max: 7000,
			min: 3000,
		},
	},
	expertise:
		"La photo montre un mur avec des traces d'humidité importantes, probablement dues à une infiltration d'eau. Cela peut être causé par une fuite de toiture, un problème de gouttière ou une infiltration par les murs extérieurs. Les dommages visibles incluent des taches d'humidité et potentiellement de la moisissure.",
	priceRange: {
		max: 7000,
		min: 3000,
	},
	devisMarkdown:
		"Génère un RAPPORT D'EXPERTISE complet. \n# Expertise : Mur avec traces d'humidité\n## 1. Diagnostic des dommages\nLe mur présente des traces d'humidité importantes, probablement dues à une infiltration d'eau. Cela pourrait être causé par une fuite de toiture, un problème de gouttière ou une infiltration par les murs extérieurs.\n## 2. Analyse des coûts par scénarios (Min / Réaliste / Pessimiste)\n- **Min** : 3000€\n- **Réaliste** : 4500€\n- **Pessimiste** : 7000€\n## 3. Verdict de l'expert\nIl est crucial de traiter l'origine de l'infiltration pour éviter des dommages structurels plus graves. Réparation nécessaire pour éviter la détérioration.",
	technicalPoints: [
		"Identifier et réparer la source de l'infiltration d'eau.",
		"Traiter les murs avec un produit anti-moisissure.",
		"Consulter un professionnel pour une évaluation complète.",
	],
};

const FAKE_METADATA = {
	domain: "Habitation & Travaux",
	category: "SIMULATION",
	location: "50320 (Manche)",
	analyzedAt: "2026-01-18T23:28:30.970Z",
	confidenceIndex: 0.9,
};

export class ProjectService {
	private creditsService: CreditsService;
	private aiService: AIService;

	constructor(private fastify: FastifyInstance) {
		this.creditsService = new CreditsService(fastify);
		this.aiService = new AIService(fastify);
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

	async create(payload: {
		name?: string;
		chatState?: Partial<ChatState>;
		userId: string;
		category: string;
	}) {
		const { data, error } = await this.fastify.supabase
			.from("projects")
			.insert({
				category: payload.category,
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
		payload: {
			name?: string;
			category?: string;
			chatState?: ChatState;
			status?: string;
		},
	) {
		const { name, chatState, status, category } = payload;

		const updateData: any = {};
		if (name !== undefined) updateData.name = name;
		if (chatState !== undefined) updateData.chat_state = chatState;
		if (status !== undefined) updateData.status = status;
		if (category !== undefined) updateData.category = category;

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

	async analyze(
		id: string,
		userId: string,
		chatState: ChatState,
		category: string,
	) {
		return {
			data: FAKE_DATA,
			metadata: FAKE_METADATA,
		};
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

		const { history, imagesB64 } = await this.prepareAIContext(
			chatState,
			project.id,
			userId,
		);

		const aiResult = await this.aiService.generateAnalysis(
			category,
			history,
			imagesB64,
		);
		const { data: analysis, error: analysisError } = await this.fastify.supabase
			.from("project_analyses")
			.insert({
				project_id: id,
				user_id: userId,
				data: aiResult.data,
				metadata: aiResult.metadata,
			})
			.select()
			.single();

		if (analysisError) {
			this.fastify.log.error(
				{ err: analysisError },
				"Erreur sauvegarde analyse",
			);
			throw new Error("Erreur lors de l'enregistrement de l'analyse");
		}

		return analysis;
	}

	async getLatestAnalysis(projectId: string, userId: string) {
		const { data, error } = await this.fastify.supabase
			.from("project_analyses")
			.select("*")
			.eq("project_id", projectId)
			.eq("user_id", userId)
			.order("created_at", { ascending: false })
			.limit(1)
			.single();

		if (error) {
			if (error.code === "PGRST116") return null;

			this.fastify.log.error(
				{ err: error, projectId },
				"Erreur getLatestAnalysis",
			);
			throw new Error("Impossible de récupérer l'analyse");
		}

		return data;
	}

	private prepareAIContext = async (
		chatState: ChatState,
		projectId: string,
		userId: string,
	): Promise<{
		history: { step: string; question: string; answer: string }[];
		imagesB64: string[];
	}> => {
		const { path, messages }: { path: string[]; messages: Message[] } =
			chatState;

		const history = path
			.map((stepId) => {
				const botMsg = messages.find(
					(m) => m.stepId === stepId && m.role === "bot",
				);

				const userMessages = messages.filter(
					(m) => m.stepId === stepId && m.role === "user",
				);

				if (!botMsg || userMessages.length === 0) return null;

				const combinedAnswer = userMessages
					.map((m) => {
						if (m.type === "file" && m.fileData) {
							return `[Fichier: ${m.fileData.name}]`;
						}
						return m.content;
					})
					.join(" / ");

				return {
					step: stepId,
					question: botMsg.content,
					answer: combinedAnswer,
				};
			})
			.filter(
				(item): item is { step: string; question: string; answer: string } =>
					item !== null,
			);

		const fileUrls = messages
			.filter(
				(m): m is Message & { fileData: { url: string } } =>
					m.type === "file" && !!m.fileData?.url,
			)
			.map((m) => m.fileData.url);

		const imagesB64 = (
			await Promise.all(
				fileUrls.map(async (url) => {
					try {
						const parts = url.split("/");
						const viewIndex = parts.indexOf("view");
						const fileId = viewIndex !== -1 ? parts[viewIndex - 1] : null;

						if (!fileId) {
							this.fastify.log.warn(
								`Impossible d'extraire l'ID du fichier depuis l'URL: ${url}`,
							);
							return null;
						}

						const { buffer } = await this.getFileStream(
							projectId,
							fileId,
							userId,
						);
						return buffer.toString("base64");
					} catch (error) {
						this.fastify.log.error(error, `Erreur conversion image ${url}`);
						return null;
					}
				}),
			)
		).filter((img): img is string => img !== null);

		return {
			history,
			imagesB64,
		};
	};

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
