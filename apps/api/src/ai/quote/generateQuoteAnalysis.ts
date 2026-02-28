import type { AIContext, Message, ProjectAnalysis } from "@deviscope/shared";
import type { FastifyInstance } from "fastify";
import type OpenAI from "openai";
import type { BodaccService } from "@/services/bodacc.service";
import type { RgeService } from "@/services/rge.services";
import type { SireneService } from "@/services/sirene.service";
import { normalizeQuoteResult } from "../formatters/normalizeQuoteResult";
import { buildQuotePartialMessage } from "./buildQuotePartialMessage";
import { extractAndAnalyzeQuote } from "./extractAndAnalyzeQuote";
import { generateFinalAnalysisAndReport } from "./generateFinalAnalysisAndReport";
import { mockExtractAndAnalyzeQuote } from "./mockScript/mockExtractAndAnalyzeQuote";
import { mockGenerateFinalAnalysisAndReport } from "./mockScript/mockGenerateFinalAnalysisAndReport";
import { mockGetCompanyBySiret } from "./mockScript/mockGetCompanyBySiret";

const RGE_CATEGORIES = ["building", "garden"];

export async function generateQuoteAnalysis(
	context: AIContext,
	apis: {
		openai: OpenAI;
		sirene: SireneService;
		rge: RgeService;
		bodacc: BodaccService;
		fastify: FastifyInstance;
	},
	onProgress: (status: string, message?: Message) => Promise<void>,
): Promise<ProjectAnalysis | { userError: string }> {
	const { openai, sirene, bodacc, rge, fastify } = apis;
	const { category } = context;

	try {
		// ========================================
		// APPEL 1: EXTRACTION & ANALYSE TECHNIQUE
		// ========================================

		await onProgress("FILE_ANALYSIS");
		const quoteAnalysis =
			fastify.config.FAKE_DATA === "true"
				? await mockExtractAndAnalyzeQuote()
				: await extractAndAnalyzeQuote(context, openai);

		if (!quoteAnalysis?.extraction) {
			return { userError: "Analyse technique invalide" };
		}
		if (quoteAnalysis?.userError) {
			return { userError: quoteAnalysis.userError };
		}

		const analysisMessage = await buildQuotePartialMessage(
			quoteAnalysis,
			context,
			fastify,
		);
		await onProgress("SIRET_CHECK", analysisMessage);

		// ========================================
		// VÉRIFICATION LÉGALE (SANS APPEL IA)
		// ========================================

		let companyInfo: Awaited<ReturnType<SireneService["getCompanyBySiret"]>> =
			null;
		let healthInfo: {
			siretValid: boolean;
			healthStatus: "OK" | "CRITICAL";
			lastProcedureType?: string;
			historique?: Array<{ type: string; date: string; daysAgo: number }>;
		} | null = null;
		let rgeInfo: {
			isRge: boolean;
			message: string;
			certifications: any[];
		} | null = null;

		if (quoteAnalysis.extraction?.siret || quoteAnalysis.extraction?.siren) {
			try {
				const rawSiret = quoteAnalysis.extraction?.siret?.replace(/\D/g, "");
				const rawSiren = quoteAnalysis.extraction?.siren?.replace(/\D/g, "");

				if (rawSiret?.length === 14) {
					companyInfo =
						fastify.config.FAKE_DATA === "true"
							? await mockGetCompanyBySiret(rawSiret)
							: await sirene.getCompanyBySiret(rawSiret);
				}

				// Fallback SIREN si SIRET invalide ou introuvable
				if (!companyInfo && rawSiren?.length === 9) {
					companyInfo = await sirene.getCompanyBySiren(rawSiren);
				}

				if (companyInfo) {
					const [health, rgeStatus] = await Promise.all([
						bodacc.checkHealth(companyInfo.siret),
						RGE_CATEGORIES.includes(category)
							? rge.checkStatus(companyInfo.siret)
							: Promise.resolve(null),
					]);

					if (rgeStatus) {
						rgeInfo = {
							isRge: rgeStatus.isRge,
							message: rgeStatus.message,
							certifications: rgeStatus.certifications,
						};
					}

					const isClosed = companyInfo.isClosed === true;
					const healthStatus =
						isClosed || health.hasProcedure ? "CRITICAL" : "OK";

					healthInfo = {
						siretValid: true,
						healthStatus,
						lastProcedureType: health?.lastProcedureType,
						historique: health?.historique,
					};

					quoteAnalysis.legalAudit = {
						...quoteAnalysis.legalAudit,
						// SIRET officiel validé par Sirene (pas celui extrait du devis)
						siret: companyInfo.siret,
						siretValid: true,
						companyName: companyInfo.name,
						address: companyInfo.fullAddress,
						activityCode: companyInfo.activityCode,
						creationDate: companyInfo.creationDate,
						isClosed: companyInfo.isClosed,
						healthStatus: healthInfo.healthStatus,
						lastProcedureType: healthInfo.lastProcedureType,
						historique: healthInfo.historique,
						isRge: rgeInfo?.isRge || false,
						rgeMessage: rgeInfo?.message || "Non applicable",
						certifications: rgeInfo?.certifications || [],
						// assurances vient du 1er call GPT, on le préserve via spread
					};
				} else {
					quoteAnalysis.legalAudit = {
						...quoteAnalysis.legalAudit,
						siretValid: false,
					};
				}
			} catch (error) {
				console.warn("Erreur SIRET/BODACC/RGE:", error);
				quoteAnalysis.legalAudit = {
					...quoteAnalysis.legalAudit,
					siretValid: false,
				};
			}
		} else {
			quoteAnalysis.legalAudit = {
				...quoteAnalysis.legalAudit,
				siretValid: false,
			};
		}

		// ========================================
		// APPEL 2: SCORE FINAL + VERDICT
		// ========================================

		const { result: finalAnalysis, fullPromptCapture } =
			fastify.config.FAKE_DATA === "true"
				? await mockGenerateFinalAnalysisAndReport(quoteAnalysis)
				: await generateFinalAnalysisAndReport({
						quoteAnalysis,
						openai,
						healthInfo: healthInfo || undefined,
						rgeInfo: rgeInfo || undefined,
						context,
					});

		// ========================================
		// NORMALISATION & RETOUR
		// ========================================

		await onProgress("NORMALIZATION");
		const result = normalizeQuoteResult(finalAnalysis, fullPromptCapture);

		await onProgress("COMPLETED");
		return result as any;
	} catch (error) {
		await onProgress("ERROR");
		throw error;
	}
}
