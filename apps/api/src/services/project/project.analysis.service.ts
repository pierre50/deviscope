import type {
	ChatState,
	ComparisonAnalysis,
	ComparisonContext,
	ExtractedContent,
	Message,
	ProjectAnalysis,
	ProjectAnalysisType,
	ProjectCategory,
	QuoteAnalysis,
	SimulationAnalysis,
	StepId,
} from "@deviscope/shared";
import type { FastifyInstance } from "fastify";
import { fromBuffer } from "pdf2pic";
import { buildComparisonFinalMessage } from "@/ai/comparison/messages/buildComparisonFinalMessage";
import { newMessage } from "@/ai/helpers/message";
import { buildQuoteFinalMessage } from "@/ai/quote/messages/buildQuoteFinalMessage";
import { buildSimulationFinalMessage } from "@/ai/simulation/messages/buildSimulationFinalMessage";
import { optimizeImage } from "@/utils/image";
import { mapToCamel } from "@/utils/mapping";
import { AIService } from "../openai.service";
import { getFileStream, verifyProjectOwnership } from "./helpers";

export class ProjectAnalysisService {
	private aiService: AIService;

	constructor(protected fastify: FastifyInstance) {
		this.aiService = new AIService(fastify);
	}

	async getProjectAnalyses(
		projectId: string,
		userId: string,
		filters?: { type?: ProjectAnalysisType; limit?: number },
	): Promise<ProjectAnalysis[]> {
		let query = this.fastify.supabase
			.from("project_analyses")
			.select("*")
			.eq("project_id", projectId)
			.eq("user_id", userId)
			.order("created_at", { ascending: false });

		if (filters?.type) query = query.eq("type", filters.type);
		if (filters?.limit) query = query.limit(filters.limit);

		const { data, error } = await query;
		if (error) throw new Error("Impossible de récupérer les analyses");
		return mapToCamel<ProjectAnalysis[]>(data);
	}

	async analyze(
		projectId: string,
		userId: string,
		context: {
			chatState: ChatState;
			type: ProjectAnalysisType;
			category: ProjectCategory;
			onProgress: (status: string, message?: Message) => Promise<void>;
		},
	) {
		const project = await verifyProjectOwnership(
			projectId,
			userId,
			"id, zip_code, name",
			this.fastify,
		);
		const { chatState, type, category, onProgress } = context;

		if (!category) throw new Error("Catégorie manquante");

		await onProgress("DATA_FETCH");
		const history = this.extractChatHistory(chatState, type);
		const files = await this.extractFileContent(
			chatState.messages,
			chatState.activeGroupId,
			projectId,
		);
		const postalCode = project.zipCode;

		const baseContext = {
			category,
			history,
			files,
			postalCode,
			projectId,
			activeGroupId: chatState.activeGroupId,
		};

		let aiResult: SimulationAnalysis.Result | QuoteAnalysis.Result;

		switch (type) {
			case "simulation":
				aiResult = await this.aiService.generateSimulation(
					baseContext,
					onProgress,
				);
				break;
			case "quote_analysis":
				aiResult = await this.aiService.generateQuoteAnalysis(
					baseContext,
					onProgress,
				);
				break;
			default:
				throw new Error("Type d'analyse manquant");
		}

		if (aiResult.userError) {
			const { answers, activeGroupId } = chatState;
			const firstAnswers =
				answers?.[activeGroupId]?.["START"] ||
				answers?.[activeGroupId]?.["AFTER_ANALYSIS_HUB"];
			const getLastInputStepId =
				firstAnswers?.[0] === "QUOTE_ANALYZE"
					? "QUOTE_COLLECT"
					: "INFO_COLLECT";

			const errorMessage = await newMessage(
				projectId,
				{
					content: aiResult.userError,
					groupId: chatState.activeGroupId,
					metadata: { nextStep: getLastInputStepId },
				},
				this.fastify,
			);

			await onProgress("USER_ERROR", errorMessage);
			return { userError: aiResult.userError };
		}

		if (!aiResult?.data) throw new Error("Problème avec la réponse IA");

		await onProgress("SAVE_ANALYSIS");

		let updatedName: string | undefined;
		if (aiResult.data?.entete?.titre && !project.name) {
			updatedName = aiResult.data.entete.titre;
			await this.fastify.supabase
				.from("projects")
				.update({ name: aiResult.data.entete.titre })
				.eq("id", projectId);
		}

		const { data: analysis, error: analysisError } = await this.fastify.supabase
			.from("project_analyses")
			.insert({
				project_id: projectId,
				type,
				group_id: chatState.activeGroupId,
				user_id: userId,
				data: aiResult.data,
				metadata: aiResult.metadata,
			})
			.select("*")
			.single();

		if (analysisError)
			throw new Error("Erreur lors de l'enregistrement de l'analyse");

		switch (type) {
			case "simulation": {
				const msg = await buildSimulationFinalMessage(
					analysis,
					baseContext,
					this.fastify,
				);
				await onProgress("SIMULATION_GEN", msg);
				break;
			}
			case "quote_analysis": {
				const msg = await buildQuoteFinalMessage(
					analysis,
					baseContext,
					this.fastify,
				);
				await onProgress("QUOTE_ANALYSIS", msg);
				break;
			}
		}

		const comparisonContext = await this.prepareComparisonContext(
			projectId,
			userId,
		);
		let analysisComparison: ProjectAnalysis<ComparisonAnalysis.Data> | null =
			null;

		if (comparisonContext && comparisonContext.quotes.length > 1) {
			try {
				const autoComparison = await this.aiService.generateComparison(
					{ ...baseContext, ...comparisonContext },
					onProgress,
				);

				const { data: newComparison, error: compError } =
					await this.fastify.supabase
						.from("project_analyses")
						.insert({
							project_id: projectId,
							type: "comparison",
							group_id: chatState.activeGroupId,
							user_id: userId,
							data: autoComparison.data,
							metadata: autoComparison.metadata,
						})
						.select("*")
						.single();

				if (compError) throw new Error("Erreur enregistrement comparaison");

				const compMsg = await buildComparisonFinalMessage(
					newComparison,
					baseContext,
					this.fastify,
				);
				await onProgress("SAVE_COMPARISON", compMsg);

				analysisComparison = newComparison;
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

	private async extractFileContent(
		messages: Message[],
		activeGroupId: string,
		projectId: string,
	): Promise<ExtractedContent[]> {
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

					const { buffer } = await getFileStream(
						projectId,
						fileId,
						this.fastify,
					);

					if (
						contentType.includes("pdf") ||
						msg.fileData.name?.endsWith(".pdf")
					) {
						const results: ExtractedContent[] = [];
						try {
							this.fastify.log.info(
								`Buffer size: ${buffer.length}, contentType: ${contentType}`,
							);
							const convert = fromBuffer(buffer, {
								saveFilename: `page_${Date.now()}`,
								savePath: "./tmp",
								height: 2339,
								density: 120,
								width: 1000,
								preserveAspectRatio: true,
								format: "jpeg",
								quality: 75,
							});
							const output = await convert.bulk(-1, { responseType: "base64" });
							output.forEach((page) => {
								results.push({
									type: "image_url" as const,
									value: page.base64 || "",
									mimeType: "image/jpeg",
								});
							});
						} catch (err) {
							this.fastify.log.error(err, "Erreur conversion image PDF");
						}
						return results;
					}

					const optimized = await optimizeImage(buffer);
					return {
						type: "image_url" as const,
						value: optimized.data,
						mimeType: optimized.mimeType,
					};
				} catch (error) {
					this.fastify.log.error(error, "Erreur traitement fichier");
					return null;
				}
			}),
		);

		return contents.flat().filter((c): c is ExtractedContent => c !== null);
	}

	private async prepareComparisonContext(
		projectId: string,
		userId: string,
	): Promise<ComparisonContext | null> {
		const quotes = (await this.getProjectAnalyses(projectId, userId, {
			type: "quote_analysis",
		})) as ProjectAnalysis<QuoteAnalysis.Data>[];

		if (!quotes.length) return null;
		return { quotes };
	}

	private extractChatHistory(
		chatState: ChatState,
		type: ProjectAnalysisType,
	): string {
		const neededStepId: StepId =
			type === "simulation" ? "INFO_COLLECT" : "QUOTE_COLLECT";
		return chatState.messages
			.filter(
				(m) =>
					m.groupId === chatState.activeGroupId &&
					m.stepId === neededStepId &&
					m.role === "user",
			)
			.map((m) => m.content)
			.join("\n");
	}
}
