import crypto from "node:crypto";
import type {
	AIHistoryItem,
	ChatState,
	ComparisonContext,
	ExtractedContent,
	Message,
	Project,
	ProjectAnalysis,
	ProjectAnalysisType,
	ProjectCategory,
	ProjectFile,
	ProjectListItem,
	QuoteAnalysisContext,
	SimulationContext,
} from "@deviscope/shared";
import { validateProjectFile } from "@deviscope/shared";
import type { FastifyInstance } from "fastify";
import { PDFParse } from "pdf-parse";
import { fromBuffer } from "pdf2pic";
import { optimizeImage } from "@/utils/image";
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

const PROJECT_DETAILS_SELECT = `
    *,
    files:project_files(
        id, name, url, type, size, status, created_at, project_id
    )
`;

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
			.select(PROJECT_DETAILS_SELECT)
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
		category?: ProjectCategory;
	}) {
		const { data, error } = await this.fastify.supabase
			.from("projects")
			.insert({
				category: payload.category || "other",
				name: payload.name,
				chat_state: payload.chatState,
				user_id: payload.userId,
			})
			.select(PROJECT_DETAILS_SELECT)
			.single();

		if (error) throw error;

		return mapToCamel<Project>(data);
	}

	async update(
		id: string,
		userId: string,
		payload: {
			name?: string;
			category?: ProjectCategory;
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
			.select(PROJECT_DETAILS_SELECT)
			.single();

		if (error) throw error;
		return mapToCamel<Project>(data);
	}

	async delete(id: string, userId: string) {
		const { data: filesToDelete, error: fetchError } =
			await this.fastify.supabase
				.from("project_files")
				.select("storage_path")
				.eq("project_id", id)
				.eq("user_id", userId);

		if (fetchError) throw fetchError;

		if (filesToDelete && filesToDelete.length > 0) {
			const paths = filesToDelete.map((f) => f.storage_path);

			const { error: storageError } = await this.fastify.supabase.storage
				.from("project-files")
				.remove(paths);

			if (storageError) {
				this.fastify.log.error(
					storageError,
					"Erreur Storage lors du delete projet",
				);
			}
		}

		const { error: deleteError } = await this.fastify.supabase
			.from("projects")
			.delete()
			.eq("id", id)
			.eq("user_id", userId);

		if (deleteError) throw deleteError;

		return true;
	}

	async analyze(
		id: string,
		userId: string,
		context: {
			chatState: ChatState;
			type: ProjectAnalysisType;
			category: ProjectCategory;
		},
	) {
		const project = await this.getById(id, userId);
		if (!project) throw new Error("Projet non trouvé ou accès refusé");

		const { chatState, type, category } = context;
		if (!category) {
			throw new Error("Erreur lors de l'analyse la categorie et manquante");
		}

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

		let aiResult: any;
		switch (type) {
			case "simulation": {
				const { history, fileContents, pastAnalyses, postalCode } =
					await this.prepareSimulationContext(chatState, project.id, userId);

				aiResult = await this.aiService.generateSimulation({
					category,
					history,
					files: fileContents,
					pastAnalyses,
					postalCode,
				});
				break;
			}
			case "quote_analysis": {
				const { history, simulationResult, quoteFiles } =
					await this.prepareQuoteAnalysisContext(chatState, project.id, userId);

				aiResult = await this.aiService.generateQuoteAnalysis({
					category,
					history,
					simulation: simulationResult,
					files: quoteFiles,
				});
				break;
			}
			default:
				throw new Error("Erreur lors de l'analyse le type et manquant");
		}

		if (!aiResult.data) {
			throw new Error("Erreur lors de l'analyse problème avec l'IA");
		}

		const { data: analysis, error: analysisError } = await this.fastify.supabase
			.from("project_analyses")
			.insert({
				project_id: id,
				type,
				group_id: chatState.activeGroupId,
				user_id: userId,
				data: aiResult.data,
				metadata: aiResult.metadata,
				raw_analysis: aiResult.rawAnalysis,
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

		// 🔥 COMPARAISON AUTOMATIQUE
		const comparisonContext = await this.prepareComparisonContext(
			project.id,
			userId,
		);

		let analysisComparison: ProjectAnalysis | null = null;

		if (
			comparisonContext &&
			this.shouldTriggerAutoComparison(comparisonContext)
		) {
			this.fastify.log.info(
				{ projectId: id },
				"✨ Déclenchement comparaison automatique",
			);

			try {
				const autoComparison = await this.aiService.generateComparison({
					category,
					...comparisonContext,
				});

				const { data: newAnalysisComparison, error: analysisError } =
					await this.fastify.supabase
						.from("project_analyses")
						.insert({
							project_id: id,
							type: "comparison",
							group_id: chatState.activeGroupId,
							user_id: userId,
							data: autoComparison.data,
							metadata: autoComparison.metadata,
							raw_analysis: autoComparison.rawAnalysis,
						})
						.select()
						.single();

				analysisComparison = newAnalysisComparison;

				if (analysisError) {
					this.fastify.log.error(
						{ err: analysisError },
						"Erreur sauvegarde analyse",
					);
					throw new Error("Erreur lors de l'enregistrement de l'analyse");
				}
			} catch (error) {
				this.fastify.log.error(
					{ err: error },
					"❌ Erreur comparaison automatique (non bloquante)",
				);
			}
		}

		return {
			analysis: mapToCamel<ProjectAnalysis>(analysis),
			autoComparison: analysisComparison
				? mapToCamel<ProjectAnalysis>(analysisComparison)
				: null,
		};
	}

	async getProjectAnalyses(
		projectId: string,
		userId: string,
		filters?: {
			type?: ProjectAnalysisType;
			limit?: number;
		},
	): Promise<ProjectAnalysis[]> {
		let query = this.fastify.supabase
			.from("project_analyses")
			.select("*")
			.eq("project_id", projectId)
			.eq("user_id", userId)
			.order("created_at", { ascending: false });

		if (filters?.type) {
			query = query.eq("type", filters.type);
		}

		if (filters?.limit) {
			query = query.limit(filters.limit);
		}

		const { data, error } = await query;

		if (error) {
			this.fastify.log.error(
				{ err: error, projectId },
				"Erreur getProjectAnalyses",
			);
			throw new Error("Impossible de récupérer les analyses");
		}

		return mapToCamel<ProjectAnalysis[]>(data);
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

	async deleteProjectFile(projectId: string, fileId: string, userId: string) {
		const { data: file, error: fetchError } = await this.fastify.supabase
			.from("project_files")
			.select("id, storage_path")
			.eq("id", fileId)
			.eq("project_id", projectId)
			.eq("user_id", userId)
			.single();

		if (fetchError || !file) {
			const err = new Error("Fichier non trouvé ou accès refusé");
			(err as any).statusCode = 404;
			throw err;
		}

		const { error: storageError } = await this.fastify.supabase.storage
			.from("project-files")
			.remove([file.storage_path]);

		if (storageError) {
			this.fastify.log.error(`Erreur Storage: ${storageError.message}`);
		}

		const { error: dbError } = await this.fastify.supabase
			.from("project_files")
			.delete()
			.eq("id", fileId)
			.eq("project_id", projectId);

		if (dbError) throw dbError;

		return { success: true };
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

	private extractChatHistory(chatState: ChatState): AIHistoryItem[] {
		const { path, messages, activeGroupId } = chatState;
		const groupMessages = messages.filter((m) => m.groupId === activeGroupId);

		return path
			.map((stepId) => {
				const botMsg = groupMessages.find(
					(m) => m.stepId === stepId && m.role === "bot",
				);
				const userMsgs = groupMessages.filter(
					(m) => m.stepId === stepId && m.role === "user",
				);

				if (!botMsg?.content || userMsgs.length === 0) return null;

				return {
					step: stepId as string,
					question: botMsg.content,
					answer: userMsgs
						.map(
							(m) =>
								m.content ||
								(m.fileData ? `[Fichier: ${m.fileData.name}]` : ""),
						)
						.join(" / "),
				};
			})
			.filter((item): item is AIHistoryItem => item !== null);
	}

	private extractFileContent = async (
		messages: Message[],
		activeGroupId: string,
		projectId: string,
		userId: string,
	): Promise<ExtractedContent[]> => {
		const files = messages.filter(
			(m): m is Message & { fileData: { url: string; contentType: string } } =>
				m.groupId === activeGroupId && m.type === "file" && !!m.fileData?.url,
		);

		const contents = await Promise.all(
			files.map(async (msg) => {
				try {
					const url = msg.fileData.url;
					const contentType = msg.fileData.contentType || "";

					const parts = url.split("/");
					const viewIndex = parts.indexOf("view");
					const fileId = viewIndex !== -1 ? parts[viewIndex - 1] : null;
					if (!fileId) return null;

					const { buffer } = await this.getFileStream(
						projectId,
						fileId,
						userId,
					);

					if (
						contentType.includes("pdf") ||
						msg.fileData.name.endsWith(".pdf")
					) {
						const results: ExtractedContent[] = [];

						const parser = new PDFParse({ data: buffer });
						const result = await parser.getText();
						await parser.destroy();

						results.push({
							type: "text",
							value: `[CONTENU TEXTUEL DU PDF : ${msg.fileData.name}]\n${result.text}`,
						});

						const options = {
							density: 150,
							saveFilename: `page_${Date.now()}`,
							savePath: "./tmp",
							format: "png",
							width: 1200,
						};

						try {
							const convert = fromBuffer(buffer, options);
							const output = await convert.bulk(-1, {
								responseType: "base64",
							});

							output.forEach((page) => {
								results.push({
									type: "image_url" as const,
									value: page.base64 || "",
									mimeType: "image/png",
								});
							});
						} catch (err) {
							this.fastify.log.error(err, "Erreur conversion image PDF");
						}

						return results;
					}
					const optimized = await optimizeImage(buffer);
					return {
						type: "image_url",
						value: optimized.data,
						mimeType: optimized.mimeType,
					};
				} catch (error) {
					this.fastify.log.error(error, `Erreur traitement fichier`);
					return null;
				}
			}),
		);

		return contents.flat().filter((c): c is ExtractedContent => c !== null);
	};

	private prepareSimulationContext = async (
		chatState: ChatState,
		projectId: string,
		userId: string,
	): Promise<SimulationContext> => {
		const { activeGroupId, answers } = chatState;
		const postalCode =
			answers[activeGroupId]?.["LOCATION_UPDATE"]?.[0] ||
			answers[activeGroupId]?.["LOCATION_CHECK"]?.[0];
		const history = this.extractChatHistory(chatState);

		const fileContents = await this.extractFileContent(
			chatState.messages,
			chatState.activeGroupId,
			projectId,
			userId,
		);

		const pastAnalyses = await this.getProjectAnalyses(projectId, userId, {
			type: "quote_analysis",
		});

		return {
			postalCode,
			history,
			fileContents,
			pastAnalyses,
		};
	};

	private prepareQuoteAnalysisContext = async (
		chatState: ChatState,
		projectId: string,
		userId: string,
	): Promise<QuoteAnalysisContext> => {
		const { messages, activeGroupId } = chatState;
		const history = this.extractChatHistory(chatState);

		const lastSimulationResults = await this.getProjectAnalyses(
			projectId,
			userId,
			{
				type: "simulation",
				limit: 1,
			},
		);

		const quoteFiles = await this.extractFileContent(
			messages,
			activeGroupId,
			projectId,
			userId,
		);

		return {
			history,
			simulationResult: lastSimulationResults?.[0] || null,
			quoteFiles,
		};
	};
	private prepareComparisonContext = async (
		projectId: string,
		userId: string,
	): Promise<ComparisonContext | null> => {
		const simulations = await this.getProjectAnalyses(projectId, userId, {
			type: "simulation",
			limit: 1,
		});

		const quotes = await this.getProjectAnalyses(projectId, userId, {
			type: "quote_analysis",
		});

		// Retourner null si pas assez de données pour comparer
		if (quotes.length === 0) return null;

		return {
			simulation: simulations?.[0] || null,
			quotesToCompare: quotes,
		};
	};

	private shouldTriggerAutoComparison(context: ComparisonContext): boolean {
		const { simulation, quotesToCompare } = context;

		// Cas 1 : 1 simulation + au moins 1 devis
		if (simulation && quotesToCompare.length >= 1) {
			return true;
		}

		// Cas 2 : Au moins 2 devis (même sans simulation)
		if (quotesToCompare.length >= 2) {
			return true;
		}

		return false;
	}
}
