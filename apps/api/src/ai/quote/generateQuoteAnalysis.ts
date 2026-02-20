import type { AIContext, ProjectAnalysis } from "@deviscope/shared";
import type OpenAI from "openai";
import type { BodaccService } from "@/services/bodacc.service";
import type { RgeService } from "@/services/rge.services";
import type { SireneService } from "@/services/sirene.service";
import { normalizeQuoteResult } from "../formatters/normalizeQuoteResult";
import { extractAndAnalyzeQuote } from "./extractAndAnalyzeQuote";
import { generateFinalAnalysisAndReport } from "./generateFinalAnalysisAndReport";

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

		if (technicalAnalysis?.userError) {
			return { userError: technicalAnalysis.userError };
		}

		// ========================================
		// VÉRIFICATION LÉGALE (SANS APPEL IA)
		// ========================================

		let companyInfo: any = null;
		let healthInfo: {
			siretValid: boolean;
			healthStatus: "OK" | "CRITICAL";
			message: string;
			lastProcedureType?: string;
			historique?: Array<{
				type: string;
				date: string;
				daysAgo: number;
			}>;
		} | null = null;
		let rgeInfo: {
			isRge: boolean;
			message: string;
			certifications: any[];
		} | null = null;

		if (technicalAnalysis.extraction?.siret) {
			try {
				onProgress("SIRET_CHECK");
				companyInfo = await sirene.getCompanyBySiret(
					technicalAnalysis.extraction.siret,
				);

				if (companyInfo) {
					onProgress("BODACC_CHECK");
					const health = await bodacc.checkHealth(companyInfo.siret);

					const rgeCategories = ["building", "garden"];

					if (rgeCategories.includes(category)) {
						onProgress("RGE_CHECK");
						const status = await rge.checkStatus(companyInfo.siret);
						rgeInfo = {
							isRge: status.isRge,
							message: status.message,
							certifications: status.certifications,
						};
					}

					const sirenStatus = companyInfo.isClosed
						? "CLOSED"
						: health.hasProcedure
							? "DANGER"
							: "OK";

					healthInfo = {
						siretValid: sirenStatus === "OK",
						healthStatus: sirenStatus === "OK" ? "OK" : "CRITICAL",
						message:
							sirenStatus === "CLOSED"
								? "⚠️ Entreprise cessée selon INSEE"
								: sirenStatus === "DANGER"
									? health.message
									: "✅ Entreprise active et en bonne santé",
						lastProcedureType: health?.lastProcedureType,
						historique: health?.historique,
					};

					// Enrichis les données extraction avec infos légales
					technicalAnalysis.legalAudit = {
						...technicalAnalysis.legalAudit,
						siretValid: healthInfo.siretValid,
						siretMessage: healthInfo.message,
						companyName: companyInfo.name,
						address: companyInfo.fullAddress,
						activityCode: companyInfo.activityCode,
						creationDate: companyInfo.creationDate,
						healthStatus: healthInfo.healthStatus,
						lastProcedureType: healthInfo.lastProcedureType,
						historique: healthInfo.historique,
						isRge: rgeInfo?.isRge || false,
						rgeMessage: rgeInfo?.message || "Non applicable",
						certifications: rgeInfo?.certifications || [],
					};
				} else {
					// SIRET trouvé mais pas d'infos INSEE
					technicalAnalysis.legalAudit = {
						...technicalAnalysis.legalAudit,
						siretValid: false,
						siretMessage: "❌ SIRET non trouvé dans la base INSEE",
					};
				}
			} catch (error) {
				console.warn("Erreur lors de la vérification SIRET/BODACC/RGE:", error);
				technicalAnalysis.legalAudit = {
					...technicalAnalysis.legalAudit,
					siretValid: false,
					siretMessage: "⚠️ Impossible de vérifier le SIRET (erreur API)",
				};
			}
		} else {
			// Pas de SIRET dans le devis
			technicalAnalysis.legalAudit = {
				...technicalAnalysis.legalAudit,
				siretValid: false,
				siretMessage: "❌ SIRET absent du devis",
			};
		}

		// ========================================
		// APPEL 2: SCORE FINAL + VERDICT
		// ========================================

		onProgress("FINAL_VERDICT");
		const finalAnalysis = await generateFinalAnalysisAndReport({
			technicalAnalysis,
			openai,
			healthInfo: healthInfo || undefined,
			simulation: ctx.simulation,
			rgeInfo: rgeInfo || undefined,
			ctx,
		});

		// ========================================
		// NORMALISATION & RETOUR
		// ========================================

		onProgress("NORMALIZATION");
		const result = normalizeQuoteResult(
			ctx.category,
			finalAnalysis,
			companyInfo,
		);

		onProgress("COMPLETED");
		return result as any;
	} catch (error) {
		await onProgress("ERROR");
		throw error;
	}
}
