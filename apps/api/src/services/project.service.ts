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
	ProjectJob,
	ProjectListItem,
	QuoteAnalysisContext,
	SimulationContext,
} from "@deviscope/shared";
import type { FastifyInstance } from "fastify";
import { PDFParse } from "pdf-parse";
import { fromBuffer } from "pdf2pic";
import { optimizeImage } from "@/utils/image";
import { mapToCamel } from "@/utils/mapping";
import { enqueueAnalysis } from "./jobs/jobQueue";
import { AIService } from "./openai.service";

export class ProjectService {
	private aiService: AIService;

	constructor(private fastify: FastifyInstance) {
		this.aiService = new AIService(fastify);
	}

	// ===== Routes authentifiées seulement =====

	async getAll(userId: string) {
		const { data: projects, error } = await this.fastify.supabase
			.from("projects")
			.select("id, status, name, created_at")
			.eq("user_id", userId)
			.order("created_at", { ascending: false })
			.limit(50);

		if (error) throw error;
		return mapToCamel<ProjectListItem[]>(projects);
	}

	// ===== Routes semi-publiques (anonyme ou authentifié) =====

	/**
	 * Récupérer un projet par ID (sans vérifier la propriété)
	 * La vérification de propriété se fait dans les routes
	 */
	async getById(id: string): Promise<Project> {
		const { data, error } = await this.fastify.supabase
			.from("projects")
			.select("*")
			.eq("id", id)
			.single();

		if (error) throw error;
		return mapToCamel<Project>(data);
	}

	/**
	 * Créer un nouveau projet
	 * ✅ Supporté: userId null pour anonyme, sessionId toujours défini
	 */
	async create(payload: {
		name?: string;
		chatState?: Partial<ChatState>;
		zipCode?: string;
		userId: string | null;
		sessionId: string;
		category?: ProjectCategory;
	}) {
		const { data, error } = await this.fastify.supabase
			.from("projects")
			.insert({
				category: payload.category || "building",
				name: payload.name,
				zip_code: payload.zipCode,
				chat_state: payload.chatState,
				user_id: payload.userId,
				session_id: payload.sessionId,
			})
			.select("*")
			.single();

		if (error) throw error;

		return mapToCamel<Project>(data);
	}

	/**
	 * Mettre à jour un projet
	 * ✅ Supporté: userId peut être null, sessionId pour vérification
	 */
	async update(
		id: string,
		userId: string | null,
		sessionId: string,
		payload: {
			zipCode?: string;
			isManualName?: boolean;
			name?: string;
			category?: ProjectCategory;
			chatState?: ChatState;
			status?: string;
		},
	) {
		const { name, chatState, status, category, zipCode } = payload;

		const { data: currentProject, error: fetchError } =
			await this.fastify.supabase
				.from("projects")
				.select("id")
				.eq("id", id)
				.single();

		if (fetchError || !currentProject) throw new Error("Projet introuvable");

		const updateData: any = {};

		if (chatState !== undefined) updateData.chat_state = chatState;
		if (status !== undefined) updateData.status = status;
		if (category !== undefined) updateData.category = category;
		if (zipCode !== undefined) updateData.zip_code = zipCode;
		if (name !== undefined) updateData.name = name;

		if (Object.keys(updateData).length === 0) return null;

		// ✅ Double vérification: userId OU sessionId
		let query = this.fastify.supabase
			.from("projects")
			.update(updateData)
			.eq("id", id);

		if (userId) {
			// Utilisateur authentifié
			query = query.eq("user_id", userId);
		} else {
			// Utilisateur anonyme: vérifier sessionId ET user_id null
			query = query.eq("session_id", sessionId).is("user_id", null);
		}

		const { data, error } = await query.select("*").single();

		if (error) throw error;
		return mapToCamel<Project>(data);
	}

	/**
	 * Supprimer un projet
	 * ✅ Supporté: userId peut être null, sessionId pour vérification
	 */
	async delete(
		id: string,
		userId: string | null, // ✅ Peut être null
		sessionId: string, // ✅ Pour vérification propriété
	) {
		// Récupérer les fichiers à supprimer
		let fileQuery = this.fastify.supabase
			.from("project_files")
			.select("storage_path")
			.eq("project_id", id);

		if (userId) {
			fileQuery = fileQuery.eq("user_id", userId);
		} else {
			fileQuery = fileQuery.eq("session_id", sessionId).is("user_id", null);
		}

		const { data: filesToDelete, error: fetchError } = await fileQuery;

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

		// Supprimer le projet
		let deleteQuery = this.fastify.supabase
			.from("projects")
			.delete()
			.eq("id", id);

		if (userId) {
			deleteQuery = deleteQuery.eq("user_id", userId);
		} else {
			deleteQuery = deleteQuery.eq("session_id", sessionId).is("user_id", null);
		}

		const { error: deleteError } = await deleteQuery;

		if (deleteError) throw deleteError;

		return true;
	}

	/**
	 * Supprimer tous les projets temporaires d'une session
	 * Appelé quand l'utilisateur veut créer un nouveau projet en invité
	 */
	async deleteSessionProjects(sessionId: string) {
		// Récupérer tous les projets de cette session
		const { data: projects } = await this.fastify.supabase
			.from("projects")
			.select("id")
			.eq("session_id", sessionId)
			.is("user_id", null);

		if (!projects?.length) return { deletedCount: 0 };

		// Supprimer chaque projet
		for (const project of projects) {
			try {
				await this.delete(project.id, null, sessionId);
			} catch (err) {
				this.fastify.log.error(err, `Failed to delete project ${project.id}`);
			}
		}

		return { deletedCount: projects.length };
	}

	/**
	 * Récupérer un fichier par ID
	 * Utilisé par le guard guardFileOwnership
	 */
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
			if (error.code === "PGRST116") return null; // Not found
			throw error;
		}

		return mapToCamel<ProjectFile>(data);
	}

	async getFilesByProjectId(projectId: string): Promise<ProjectFile[]> {
		const { data, error } = await this.fastify.supabase
			.from("project_files")
			.select("id, name, size, type, status, created_at, project_id, group_id")
			.eq("project_id", projectId);

		if (error) {
			this.fastify.log.error(`Erreur getFilesByProjectId: ${error.message}`);
			throw error;
		}

		return mapToCamel<ProjectFile[]>(data);
	}

	/**
	 * Uploader un fichier
	 * ✅ Supporté: userId peut être null, sessionId toujours défini
	 */
	async uploadProjectFile(
		project: Project,
		userId: string | null,
		sessionId: string,
		file: Buffer,
		fileName: string,
		mimeType: string,
		size: number,
		groupId: string | null,
	) {
		const fileId = crypto.randomUUID();
		const safeFileName = fileName.replace(/[^a-z0-9.]/gi, "_").toLowerCase();

		// ✅ Chemin inclut userId ou sessionId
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
				size: size,
				group_id: groupId,
				storage_path: storagePath,
			})
			.select("*")
			.single();

		if (dbError) throw dbError;
		return mapToCamel<ProjectFile>(dbFile);
	}

	/**
	 * Supprimer un fichier
	 * ✅ Supporté: userId peut être null, sessionId pour vérification
	 */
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

	/**
	 * Récupérer un stream de fichier pour visualisation
	 * Signature simplifiée: vérification propriété faite dans le guard
	 */
	async getFileStream(projectId: string, fileId: string) {
		const { data: dbFile, error: dbError } = await this.fastify.supabase
			.from("project_files")
			.select("storage_path, type")
			.eq("id", fileId)
			.eq("project_id", projectId)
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

	// ===== Routes authentifiées seulement (nécessitent userId) =====

	async countByUserId(userId: string): Promise<number> {
		const { count, error } = await this.fastify.supabase
			.from("projects")
			.select("*", { count: "exact", head: true })
			.eq("user_id", userId);

		if (error) {
			console.error("Erreur lors du comptage des projets (userId):", error);
			throw error;
		}

		return count || 0;
	}

	async migrateSessionToUser(
		sessionId: string,
		userId: string,
		projectId: string,
	) {
		const { data: project } = await this.fastify.supabase
			.from("projects")
			.select("id")
			.eq("id", projectId)
			.eq("session_id", sessionId)
			.is("user_id", null)
			.single();

		if (!project) {
			throw new Error("Projet non trouvé ou n'appartient pas à cette session");
		}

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
					.from("projects")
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

	async countBySession(sessionId: string): Promise<number> {
		const { count } = await this.fastify.supabase
			.from("projects")
			.select("*", { count: "exact", head: true })
			.eq("session_id", sessionId)
			.is("user_id", null);
		return count || 0;
	}

	async countAnalysesByProjectId(
		projectId: string,
		options: { excludeTypes: string[] },
	): Promise<number> {
		const { count, error } = await this.fastify.supabase
			.from("project_analyses")
			.select("*", { count: "exact", head: true })
			.eq("project_id", projectId)
			.not("type", "in", `(${options.excludeTypes.join(",")})`);

		if (error) {
			console.error("Erreur countAnalysesByProjectId:", error);
			throw error;
		}

		return count || 0;
	}

	async getActiveJobs(
		projectId: string,
		userId: string,
	): Promise<ProjectJob[]> {
		await this.verifyProjectOwnership(projectId, userId);

		const { data, error } = await this.fastify.supabase
			.from("project_jobs")
			.select("*")
			.eq("project_id", projectId)
			.is("processed_at", null)
			.order("created_at", { ascending: false });

		if (error) throw error;
		return mapToCamel<ProjectJob[]>(data);
	}

	async getProjectFiles(
		projectId: string,
		userId: string,
	): Promise<ProjectFile[]> {
		await this.verifyProjectOwnership(projectId, userId);

		const { data, error } = await this.fastify.supabase
			.from("project_files")
			.select("*")
			.eq("project_id", projectId)
			.order("created_at", { ascending: false });

		if (error) throw error;
		return mapToCamel<ProjectFile[]>(data);
	}

	async markJobAsProcessed(
		jobId: string,
		projectId: string,
		userId: string,
	): Promise<ProjectJob> {
		await this.verifyProjectOwnership(projectId, userId);

		const { data, error } = await this.fastify.supabase
			.from("project_jobs")
			.update({
				processed_at: new Date().toISOString(),
			})
			.eq("id", jobId)
			.eq("project_id", projectId)
			.select()
			.single();

		if (error) throw error;
		return mapToCamel<ProjectJob>(data);
	}

	async analyzeViaQueue(
		id: string,
		userId: string,
		context: {
			chatState: ChatState;
			type: ProjectAnalysisType;
			category: ProjectCategory;
		},
	) {
		await this.verifyProjectOwnership(id, userId);

		const { error: errorPricing } = await this.fastify.supabase.rpc(
			"decrement_analyses",
			{ user_id: userId },
		);

		if (errorPricing) {
			throw new Error("Impossible de décrémenter les analyses");
		}

		const { data: profile, error: profileError } = await this.fastify.supabase
			.from("profiles")
			.select("analyses_remaining")
			.eq("id", userId)
			.single();

		if (profileError || !profile) {
			throw new Error("Impossible de récupérer le compteur");
		}

		const job = await enqueueAnalysis({
			projectId: id,
			userId,
			chatState: context.chatState,
			type: context.type,
			category: context.category,
			currentStep: "START",
		});

		const { data: jobRecord, error } = await this.fastify.supabase
			.from("project_jobs")
			.insert({
				project_id: id,
				type: context.type,
				status: "START",
				progress: 0,
				job_id: job,
			})
			.select()
			.single();

		if (error || !jobRecord) {
			throw new Error("Impossible de créer le job en DB");
		}

		return {
			job: mapToCamel<ProjectJob>(jobRecord),
			analysesRemaining: profile.analyses_remaining,
		};
	}

	async analyze(
		projectId: string,
		userId: string,
		context: {
			chatState: ChatState;
			type: ProjectAnalysisType;
			category: ProjectCategory;
			onProgress: (status: string) => Promise<void>;
		},
	) {
		const project = await this.verifyProjectOwnership(
			projectId,
			userId,
			"id, zip_code, name",
		);

		const { chatState, type, category, onProgress } = context;

		if (!category) {
			throw new Error("Erreur lors de l'analyse la categorie et manquante");
		}

		await onProgress("DATA_FETCH");
		const history = await this.extractChatHistory(chatState);
		const files = await this.extractFileContent(
			chatState.messages,
			chatState.activeGroupId,
			projectId,
		);
		const postalCode = project.zipCode;
		let aiResult: any;
		switch (type) {
			case "simulation": {
				const { pastAnalyses } = await this.prepareSimulationContext(
					chatState,
					projectId,
					userId,
				);

				aiResult = await this.aiService.generateSimulation(
					{
						category,
						history,
						files,
						pastAnalyses,
						postalCode,
					},
					onProgress,
				);

				break;
			}
			case "quote_analysis": {
				const { simulationResult } = await this.prepareQuoteAnalysisContext(
					chatState,
					projectId,
					userId,
				);

				aiResult = await this.aiService.generateQuoteAnalysis(
					{
						category,
						history,
						simulation: simulationResult,
						files,
						postalCode,
					},
					onProgress,
				);
				break;
			}
			default:
				throw new Error("Erreur lors de l'analyse le type et manquant");
		}

		if (aiResult.userError) {
			return { userError: aiResult.userError };
		}

		if (!aiResult?.data) {
			throw new Error("Erreur lors de l'analyse problème avec l'IA");
		}

		let updatedName: string | undefined;
		if (aiResult.data?.entete?.titre && !project.name) {
			updatedName = aiResult.data.entete.titre;
			await this.fastify.supabase
				.from("projects")
				.update({ name: aiResult.data.entete.titre })
				.eq("id", projectId);
		}

		await onProgress("SAVE_ANALYSIS");
		const { data: analysis, error: analysisError } = await this.fastify.supabase
			.from("project_analyses")
			.insert({
				project_id: projectId,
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

		const comparisonContext = await this.prepareComparisonContext(
			projectId,
			userId,
		);

		let analysisComparison: ProjectAnalysis | null = null;

		if (
			comparisonContext &&
			this.shouldTriggerAutoComparison(comparisonContext)
		) {
			this.fastify.log.info(
				{ projectId },
				"✨ Déclenchement comparaison automatique",
			);

			try {
				await onProgress?.("Comparaison des analyses");
				const autoComparison = await this.aiService.generateComparison({
					category,
					...comparisonContext,
				});

				await onProgress("SAVE_COMPARISON");
				const { data: newAnalysisComparison, error: analysisError } =
					await this.fastify.supabase
						.from("project_analyses")
						.insert({
							project_id: projectId,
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
			updatedName,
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
						.map((m) => {
							if (m.fileData) return "";
							return m.content || "";
						})
						.filter(Boolean)
						.join(" / "),
				};
			})
			.filter((item): item is AIHistoryItem => item !== null);
	}

	private extractFileContent = async (
		messages: Message[],
		activeGroupId: string,
		projectId: string,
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

					const { buffer } = await this.getFileStream(projectId, fileId);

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
		const pastAnalyses = await this.getProjectAnalyses(projectId, userId, {
			type: "quote_analysis",
		});

		return {
			pastAnalyses,
		};
	};

	private prepareQuoteAnalysisContext = async (
		chatState: ChatState,
		projectId: string,
		userId: string,
	): Promise<QuoteAnalysisContext> => {
		const lastSimulationResults = await this.getProjectAnalyses(
			projectId,
			userId,
			{
				type: "simulation",
				limit: 1,
			},
		);

		return {
			simulationResult: lastSimulationResults?.[0] || null,
		};
	};

	private prepareComparisonContext = async (
		projectId: string,
		userId: string,
	): Promise<ComparisonContext | null> => {
		const quotesToCompare = await this.getProjectAnalyses(projectId, userId, {
			type: "quote_analysis",
		});

		if (quotesToCompare.length === 0) return null;

		return {
			quotes: quotesToCompare,
		};
	};

	private shouldTriggerAutoComparison(context: ComparisonContext): boolean {
		const { quotes } = context;

		// Cas 2 : Au moins 2 devis (même sans simulation)
		if (quotes.length >= 2) {
			return true;
		}

		return false;
	}

	/**
	 * Vérifier que l'utilisateur possède le projet et le retourner
	 * Utilisé par les routes authentifiées seulement
	 */
	private async verifyProjectOwnership(
		projectId: string,
		userId: string,
		select: string = "id",
	): Promise<Project> {
		const { data, error } = await this.fastify.supabase
			.from("projects")
			.select(select)
			.eq("id", projectId)
			.eq("user_id", userId)
			.single();

		if (error || !data) {
			throw new Error("Project not found or unauthorized");
		}

		return mapToCamel<Project>(data);
	}
}
