import type { AIContext, ProjectAnalysis } from "@deviscope/shared";
import type OpenAI from "openai";
import type { BodaccService } from "@/services/bodacc.service";
import type { RgeService } from "@/services/rge.services";
import type { SireneService } from "@/services/sirene.service";
import { normalizeQuoteResult } from "../formatters/normalizeQuoteResult";
import { extractAndAnalyzeQuote } from "./extractAndAnalyzeQuote";
import { generateFinalAnalysisAndReport } from "./generateFinalAnalysisAndReport";

const RGE_CATEGORIES = ["building", "garden"];

export async function generateQuoteAnalysis(
	ctx: AIContext,
	apis: {
		openai: OpenAI;
		sirene: SireneService;
		rge: RgeService;
		bodacc: BodaccService;
	},
	onProgress: (status: string) => Promise<void>,
): Promise<ProjectAnalysis | { userError: string }> {
	const { openai, sirene, bodacc, rge } = apis;
	const { category } = ctx;

	try {
		// ========================================
		// APPEL 1: EXTRACTION & ANALYSE TECHNIQUE
		// ========================================

		onProgress("FILE_ANALYSIS");
		const technicalAnalysis = await extractAndAnalyzeQuote(ctx, openai);

		if (!technicalAnalysis?.extraction) {
			return { userError: "Analyse technique invalide" };
		}
		if (technicalAnalysis?.userError) {
			return { userError: technicalAnalysis.userError };
		}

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

		if (
			technicalAnalysis.extraction?.siret ||
			technicalAnalysis.extraction?.siren
		) {
			try {
				onProgress("SIRET_CHECK");

				const rawSiret = technicalAnalysis.extraction?.siret?.replace(
					/\D/g,
					"",
				);
				const rawSiren = technicalAnalysis.extraction?.siren?.replace(
					/\D/g,
					"",
				);

				if (rawSiret?.length === 14) {
					companyInfo = await sirene.getCompanyBySiret(rawSiret);
				}

				// Fallback SIREN si SIRET invalide ou introuvable
				if (!companyInfo && rawSiren?.length === 9) {
					companyInfo = await sirene.getCompanyBySiren(rawSiren);
				}

				if (companyInfo) {
					onProgress("BODACC_CHECK");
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

					technicalAnalysis.legalAudit = {
						...technicalAnalysis.legalAudit,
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
					technicalAnalysis.legalAudit = {
						...technicalAnalysis.legalAudit,
						siretValid: false,
					};
				}
			} catch (error) {
				console.warn("Erreur SIRET/BODACC/RGE:", error);
				technicalAnalysis.legalAudit = {
					...technicalAnalysis.legalAudit,
					siretValid: false,
				};
			}
		} else {
			technicalAnalysis.legalAudit = {
				...technicalAnalysis.legalAudit,
				siretValid: false,
			};
		}

		// ========================================
		// APPEL 2: SCORE FINAL + VERDICT
		// ========================================

		onProgress("FINAL_VERDICT");
		const { result: finalAnalysis, fullPromptCapture } =
			await generateFinalAnalysisAndReport({
				technicalAnalysis,
				openai,
				healthInfo: healthInfo || undefined,
				rgeInfo: rgeInfo || undefined,
				ctx,
			});

		// ========================================
		// NORMALISATION & RETOUR
		// ========================================

		onProgress("NORMALIZATION");
		const result = normalizeQuoteResult(finalAnalysis, fullPromptCapture);

		onProgress("COMPLETED");
		return result as any;
	} catch (error) {
		await onProgress("ERROR");
		throw error;
	}
}
