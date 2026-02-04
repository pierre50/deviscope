// generateQuoteAnalysis.ts
import type { AIContext, SireneCompany } from "@deviscope/shared";
import type OpenAI from "openai";
import type { SireneService } from "@/services/sirene.service";
import { normalizeQuoteResult } from "../formatters/normalizeQuoteResult";
import { extractAndAnalyzeQuote } from "./extractAndAnalyzeQuote";
import { generateClientReport } from "./generateClientReport";

export async function generateQuoteAnalysis(
	ctx: AIContext,
	apis: { openai: OpenAI; sirene: SireneService },
	onProgress: (status: string) => Promise<void>,
) {
	const { openai, sirene } = apis;

	// 1️⃣ Extraction du devis
	onProgress("FILE_ANALYSIS");
	const extracted = await extractAndAnalyzeQuote(ctx, openai);

	// 2️⃣ Vérification SIRET si présent
	let companyInfo: SireneCompany | null = null;
	if (extracted.extraction?.siret) {
		try {
			onProgress("SIRET_CHECK");
			companyInfo = await sirene.getCompanyBySiret(extracted.extraction.siret);

			// ✅ Enrichir l'extraction avec les données INSEE
			if (companyInfo) {
				extracted.legalAudit = {
					...extracted.legalAudit,
					siretValid: !companyInfo.isClosed,
					siretMessage: companyInfo.isClosed
						? `⚠️ Entreprise cessée depuis le ${companyInfo.creationDate}`
						: `✅ SIRET vérifié - ${companyInfo.name} (Actif)`,
					companyName: companyInfo.name,
					address: companyInfo.fullAddress,
					activityCode: companyInfo.activityCode,
					creationDate: companyInfo.creationDate,
				};
			} else {
				extracted.legalAudit = {
					...extracted.legalAudit,
					siretValid: false,
					siretMessage: "❌ SIRET non trouvé dans la base INSEE",
				};
			}
		} catch (error) {
			// En cas d'erreur API, on log mais on continue
			console.warn("Impossible de vérifier le SIRET :", error);
			extracted.legalAudit = {
				...extracted.legalAudit,
				siretValid: false,
				siretMessage: "⚠️ Impossible de vérifier le SIRET (erreur API)",
			};
		}
	} else {
		// Pas de SIRET dans le devis
		extracted.legalAudit = {
			...extracted.legalAudit,
			siretValid: false,
			siretMessage: "❌ SIRET absent du devis",
		};
	}

	// 3️⃣ Génération du rapport avec données enrichies
	onProgress("QUOTE_ANALYSIS");
	const reportMarkdown = await generateClientReport(
		extracted,
		openai,
		ctx.simulation,
		companyInfo, // ✅ On passe les infos INSEE
	);

	// 4️⃣ Normalisation finale
	return normalizeQuoteResult(
		ctx.category,
		extracted,
		reportMarkdown || "",
		companyInfo, // ✅ Optionnel : pour l'afficher dans les métadonnées
	);
}
