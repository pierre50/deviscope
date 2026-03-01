import type { AIContext } from "@deviscope/shared";
import type OpenAI from "openai";

export async function generateFinalAnalysisAndReport({
	quoteAnalysis,
	openai,
	healthInfo,
	rgeInfo,
	context,
}: {
	quoteAnalysis: any;
	openai: OpenAI;
	healthInfo?: {
		siretValid: boolean;
		healthStatus: "OK" | "CRITICAL";
		lastProcedureType?: string;
		historique?: Array<{ type: string; date: string; daysAgo: number }>;
	};
	rgeInfo?: { isRge: boolean; message: string; certifications: any[] };
	context: AIContext;
}) {
	if (!quoteAnalysis?.extraction) {
		throw new Error("Invalid technicalAnalysis payload");
	}

	const insuranceMention =
		typeof quoteAnalysis.legalAudit?.insuranceMention === "boolean"
			? quoteAnalysis.legalAudit.insuranceMention
			: false;

	const scoringData = {
		// ===== Classification =====
		classification: quoteAnalysis.classification,
		intent: quoteAnalysis.classification?.intent,
		standing: quoteAnalysis.classification?.standing,
		complexity: quoteAnalysis.classification?.complexity,
		activeWorkTypes: quoteAnalysis.classification?.activeWorkTypes ?? [],

		// ===== Financier & Structure =====
		totalTtc: quoteAnalysis.extraction?.totalTtc,
		totalHt: quoteAnalysis.extraction?.totalHt,
		delaiExecution: quoteAnalysis.extraction?.delaiExecution,
		conditionsPaiement: quoteAnalysis.extraction?.conditionsPaiement,
		validite: quoteAnalysis.extraction?.validite,
		garanties: quoteAnalysis.extraction?.garanties,

		postes:
			quoteAnalysis.extraction?.postes
				?.filter(
					(p: any) => p.prixUnitaireHt !== 0 && p.label && p.label.length < 80,
				)
				.map((p: any) => ({
					label: p.label,
					prixUnitaireHt: p.prixUnitaireHt,
				})) ?? [],

		// ===== Technique =====
		visualSummary: quoteAnalysis.technicalAnalysis?.visualSummary,
		materialQuality: quoteAnalysis.technicalAnalysis?.materialQuality,

		// ===== Légal =====
		insuranceMention,
		missingLegalFields: quoteAnalysis.legalAudit?.missingLegalFields ?? [],
		categoryControls: quoteAnalysis.categoryControls?.missing ?? [],

		legal: {
			siretValid: healthInfo?.siretValid ?? false,
			healthStatus: healthInfo?.healthStatus ?? "OK",
			procedureCount: healthInfo?.historique?.length ?? 0,
			lastProcedureType: healthInfo?.lastProcedureType,
			isRge: rgeInfo?.isRge ?? false,
		},

		// ===== Contexte =====
		postalCode: context.postalCode,
	};

	const systemPrompt = buildCombinedPrompt(
		context,
		quoteAnalysis.classification,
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
			...quoteAnalysis,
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
		"construction générale";

	return `Tu es un expert auditeur en ${category.toUpperCase()}, spécialisé en : ${workTypesStr}.

Contexte du projet détecté :
- Intention : ${classification?.intent || "PROJET"}
- Gamme : ${classification?.standing || "STANDARD"}
- Complexité : ${classification?.complexity || "moyenne"}

RÈGLES DE SCORING (partir de 100, soustraire) :
- SIRET absent : -20
- Assurance décennale absente : -20
- Santé entreprise CRITICAL (procédure BODACC) : -30
- RGE absent si travaux éligibles aux aides : -15
- Mentions légales manquantes (délai rétractation, numéro devis...) : -5 par mention manquante (max -15)
- Paiement 100% à la commande : -15
- Conditions de paiement absentes : -5
- SIRET valide + santé OK : +10
- Décennale présente avec assureur nommé : +5

ANALYSE DES PRIX (adapter selon la gamme) :
- priceFeeling : évaluer sur la cohérence interne du devis (ratio postes/total, prix unitaires vs labels). Ne pas comparer à un marché externe.
  * COHERENT : prix unitaires cohérents entre eux, total logique
  * ELEVE : postes gonflés ou total disproportionné vs quantités
  * BAS : postes sous-évalués, risque de sous-traitance non déclarée ou matériaux low-cost
  * NON_EVALUABLE : pas assez de détail pour évaluer
- Prix élevé ACCEPTABLE si standing = LUXE.
- Prix élevé RED FLAG si standing = BAS.

strengths (2-3 points forts, uniquement si explicitement présents dans les données) :
- SIRET valide + entreprise saine → "Entreprise vérifiée et active."
- Assurance décennale mentionnée → "Assurance décennale présente."
- Délai d'exécution précisé → "Délai de réalisation clairement indiqué."
- Conditions de paiement claires → "Modalités de paiement détaillées."
- Garanties mentionnées → "Garanties produits/pose précisées."
- Postes bien détaillés avec prix unitaires → "Devis détaillé avec prix unitaires."
- RGE si travaux éligibles → "Certification RGE validée."

redFlags (uniquement si clairement identifiable dans les données) :
- Remise > 10% du totalHt → "Remise commerciale anormalement élevée (risque de vente agressive)."
- Prix élevé avec standing = BAS → "Le tarif est élevé par rapport à la gamme annoncée."
- Total disproportionné pour ${workTypesStr} dans ${postalCode || "cette région"} → "Montant global incohérent avec les standards du secteur."
- Paiement 100% à la commande → "Paiement intégral à la commande : pratique illégale pour travaux > 3 000 €."
- SIRET absent → "SIRET absent — impossible de vérifier l'entreprise."
- Santé CRITICAL → "Procédure judiciaire détectée (BODACC) — risque élevé."

missingItems (uniquement les éléments ABSENTS des données fournies) :
- TECHNIQUE : vérifier présence de "Dépose", "Évacuation", "Nettoyage" selon ${workTypesStr}.
- NORMES : mentionner les DTU ou normes manquantes pour ${workTypesStr}.
- AIDES : si travaux éligibles aux aides énergétiques et isRge = false → signaler l'inéligibilité.

expertVerdict (2-3 phrases max) :
- Recommandation claire : Signer / Négocier / Refuser.
- Mentionner le point fort principal et le risque critique.
- Justifier le prix selon la gamme et l'intention du projet.

FORMAT JSON STRICT :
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

Instruction finale : Sois strict et factuel. Ne signaler que ce qui est présent ou absent dans les données. Si aucun problème, retourner des tableaux vides [].`;
}
