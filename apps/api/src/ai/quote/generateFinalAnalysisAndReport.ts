import type { AIContext } from "@deviscope/shared";
import type OpenAI from "openai";

export async function generateFinalAnalysisAndReport({
	technicalAnalysis,
	openai,
	healthInfo,
	rgeInfo,
	ctx,
}: {
	technicalAnalysis: any;
	openai: OpenAI;
	healthInfo?: {
		siretValid: boolean;
		healthStatus: "OK" | "CRITICAL";
		lastProcedureType?: string;
		historique?: Array<{ type: string; date: string; daysAgo: number }>;
	};
	rgeInfo?: { isRge: boolean; message: string; certifications: any[] };
	ctx: AIContext;
}) {
	if (!technicalAnalysis?.extraction) {
		throw new Error("Invalid technicalAnalysis payload");
	}

	const insuranceMention =
		typeof technicalAnalysis.legalAudit?.insuranceMention === "boolean"
			? technicalAnalysis.legalAudit.insuranceMention
			: false;

	const scoringData = {
		// ===== Classification =====
		classification: technicalAnalysis.classification,
		intent: technicalAnalysis.classification?.intent,
		standing: technicalAnalysis.classification?.standing,
		complexity: technicalAnalysis.classification?.complexity,
		activeWorkTypes: technicalAnalysis.classification?.activeWorkTypes ?? [],

		// ===== Financial & Structure =====
		totalTtc: technicalAnalysis.extraction?.totalTtc,
		totalHt: technicalAnalysis.extraction?.totalHt,
		delaiExecution: technicalAnalysis.extraction?.delaiExecution,
		conditionsPaiement: technicalAnalysis.extraction?.conditionsPaiement,
		validite: technicalAnalysis.extraction?.validite,
		garanties: technicalAnalysis.extraction?.garanties,

		postes:
			technicalAnalysis.extraction?.postes
				?.filter(
					(p: any) => p.prixUnitaireHt !== 0 && p.label && p.label.length < 80,
				)
				.map((p: any) => ({
					label: p.label,
					prixUnitaireHt: p.prixUnitaireHt,
				})) ?? [],

		// ===== Technical =====
		visualSummary: technicalAnalysis.technicalAnalysis?.visualSummary,
		materialQuality: technicalAnalysis.technicalAnalysis?.materialQuality,

		// ===== Legal =====
		insuranceMention,
		missingLegalFields: technicalAnalysis.legalAudit?.missingLegalFields ?? [],
		categoryControls: technicalAnalysis.categoryControls?.missing ?? [],

		legal: {
			siretValid: healthInfo?.siretValid ?? false,
			healthStatus: healthInfo?.healthStatus ?? "OK",
			procedureCount: healthInfo?.historique?.length ?? 0,
			lastProcedureType: healthInfo?.lastProcedureType,
			isRge: rgeInfo?.isRge ?? false,
		},

		// ===== Context =====
		postalCode: ctx.postalCode,
	};

	const systemPrompt = buildCombinedPrompt(
		ctx,
		technicalAnalysis.classification,
	);
	const userPrompt = JSON.stringify(scoringData);

	const res = await openai.chat.completions.create({
		model: "gpt-4o-mini",
		messages: [
			{ role: "system", content: systemPrompt },
			{ role: "user", content: userPrompt },
		],
		response_format: { type: "json_object" },
		temperature: 0.2,
		max_tokens: 1200,
	});

	const content = res.choices[0]?.message?.content;
	if (!content) {
		throw new Error("No content returned from OpenAI");
	}

	const result = JSON.parse(content);

	return {
		result: {
			...technicalAnalysis,
			titre: result.titre,
			expertAnalysis: {
				globalScore: result.globalScore,
				priceFeeling: result.priceFeeling,
				materialQuality: result.materialQuality,
				strengths: result.strengths ?? [],
				redFlags: result.redFlags ?? [],
				missingItems: result.missingItems ?? [],
			},
			expertVerdict: result.expertVerdict,
		},
		fullPromptCapture: {
			system: systemPrompt,
			user: userPrompt,
		},
	};
}

export function buildCombinedPrompt(
	context: AIContext,
	classification?: any,
): string {
	const { category, postalCode } = context;

	const workTypesStr =
		classification?.activeWorkTypes?.map((w: any) => w.workType).join(", ") ||
		"General";

	return `Expert Auditor in ${category.toUpperCase()}.
Specialized in: ${workTypesStr}.

Detected Project Context:
- Intent: ${classification?.intent || "PROJET"}
- Standing: ${classification?.standing || "STANDARD"}
- Complexity: ${classification?.complexity || "moyenne"}

LANGUAGE: ALL text fields must be in French. No English anywhere.

SCORING RULES:
- Critical Legal Issue: score=0-30.
- Missing RGE (if work needs it): -15 pts.
- Missing Insurance: -8 pts.
- Clean History & SIRET Valid: +10 pts.

TECHNICAL ANALYSIS (Adjust severity based on Standing):
- PRICE EVALUATION:
  * High price ACCEPTABLE if Standing = LUXE.
  * High price RED FLAG if Standing = BAS.
- CONSISTENCY:
  * Ensure materialQuality aligns with Standing.

strengths (2-3 points forts factuels, uniquement si applicable):
- SIRET valide et entreprise saine → "Entreprise vérifiée et active."
- Assurance décennale mentionnée → "Assurance décennale présente."
- Délai d'exécution précisé → "Délai de réalisation clairement indiqué."
- Conditions de paiement claires → "Modalités de paiement détaillées."
- Garanties mentionnées → "Garanties produits/pose précisées."
- Postes bien détaillés → "Devis détaillé avec prix unitaires."
- RGE si travaux éligibles → "Certification RGE validée."

redFlags (courte phrase descriptive uniquement si applicable):
- AGGRESSIVE SALES:
  Si remise > 10% du totalHt.
  Texte : "Remise commerciale anormalement élevée (risque de vente agressive)."
- STANDING MISMATCH:
  Si prix élevé mais Standing = BAS.
  Texte : "Le tarif est élevé par rapport à la gamme annoncée."
- ABNORMAL RATIO:
  Si total disproportionné pour ${workTypesStr} dans ${postalCode || "cette région"}.
  Texte : "Montant global incohérent avec les standards du secteur."

missingItems:
- TECHNIQUE : Vérifier "Dépose", "Évacuation", "Nettoyage" selon ${workTypesStr}.
- NORMES : Mentionner DTU ou normes manquantes pour ${workTypesStr}.
- AIDES : Si travaux éligibles aux aides et isRge = false.

expertVerdict (2-3 phrases max, en français) :
- Inclure : Recommandation (Signer/Négocier/Fuir)
- Mentionner : Point fort principal + Risque critique.
- Justifier le prix selon Standing et Intent.

STRICT JSON FORMAT:
{
  "titre": string,
  "globalScore": number (0-100),
  "expertVerdict": string,
  "priceFeeling": "COHERENT"|"ELEVE"|"BAS"|"NON_EVALUABLE",
  "materialQuality": "HAUTE"|"CORRECTE"|"BASSE"|"NON_PRECISÉE",
  "strengths": string[],
  "redFlags": string[],
  "missingItems": string[]
}

Final Instruction:
Sois strict. Si aucun problème, retourner des tableaux vides [].`;
}
