import type { AIContext } from "@deviscope/shared";
import type OpenAI from "openai";
import { workTypePricing } from "../../helpers/getWorkTypes";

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

	const activeWorkTypes: Array<{ workType: string }> =
		quoteAnalysis.classification?.activeWorkTypes ?? [];

	const postes =
		quoteAnalysis.extraction?.postes
			?.filter(
				(p: any) => p.prixUnitaireHt !== 0 && p.label && p.label.length < 80,
			)
			.map((p: any) => ({
				label: p.label,
				prixUnitaireHt: p.prixUnitaireHt,
			})) ?? [];

	// Références marché : prixUnitaires + verification uniquement
	// budgetTypique volontairement exclu (trop large pour être utile)
	const marketRange = activeWorkTypes
		.map((w) => {
			const pricing =
				workTypePricing[w.workType as keyof typeof workTypePricing];
			if (!pricing) return null;
			return {
				workType: w.workType,
				prixUnitaires: pricing.prixUnitaires ?? [],
				verification: pricing.verification ?? null,
			};
		})
		.filter(Boolean);

	const scoringData = {
		// ===== Classification =====
		intent: quoteAnalysis.classification?.intent,
		standing: quoteAnalysis.classification?.standing,
		complexity: quoteAnalysis.classification?.complexity,
		activeWorkTypes,

		// ===== Financier & Structure =====
		totalTtc: quoteAnalysis.extraction?.totalTtc,
		totalHt: quoteAnalysis.extraction?.totalHt,
		delaiExecution: quoteAnalysis.extraction?.delaiExecution,
		conditionsPaiement: quoteAnalysis.extraction?.conditionsPaiement,
		validite: quoteAnalysis.extraction?.validite,
		garanties: quoteAnalysis.extraction?.garanties,

		postes,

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

		// ===== Références marché =====
		marketRange,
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

function buildCombinedPrompt(context: AIContext, classification?: any): string {
	const { postalCode } = context;

	const workTypesStr =
		classification?.activeWorkTypes?.map((w: any) => w.workType).join(", ") ||
		"construction générale";

	return `Tu es un expert auditeur, spécialisé en : ${workTypesStr}.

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

ANALYSE DES PRIX :
- priceFeeling : croiser les prix unitaires des postes du devis avec les prixUnitaires de référence fournis dans marketRange.
  * COHERENT : prix unitaires majoritairement dans [min, max] des références
  * ELEVE : prix unitaires majoritairement > max des références
  * BAS : prix unitaires majoritairement < min des références — risque matériaux low-cost ou sous-traitance non déclarée
  * NON_EVALUABLE : postes sans prix unitaires ou marketRange vide
- Appliquer aussi la règle "verification" de chaque workType (ex: "Fenêtre PVC posée min 550€ TTC. Moins de 500€ = bas de gamme.").
- Prix élevé ACCEPTABLE si standing = LUXE.
- Prix élevé RED FLAG si standing = BAS ou STANDARD.

ANALYSE QUALITÉ MATÉRIAUX :
- materialQuality : inférer depuis les labels ET les prix unitaires des postes, croisés avec les prixUnitaires de référence dans marketRange.
  * HAUTE : prix unitaires > max des références ET/OU matériaux premium mentionnés (alu, triple vitrage, laiton, grand format...)
  * CORRECTE : prix unitaires dans [min, max] des références, matériaux standards
  * BASSE : prix unitaires < min des références ET/OU matériaux entrée de gamme explicitement mentionnés
  * NON_PRECISÉE : aucun poste ne peut être croisé avec les références ET pas d'indication matériaux dans les labels
- Ne PAS inférer depuis la description générale — uniquement depuis les postes et leurs prix unitaires.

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
- Prix élevé avec standing = BAS ou STANDARD → "Le tarif est élevé par rapport aux standards du marché."
- Prix unitaires < min des références selon la règle verification → signaler selon la règle du workType.
- Paiement 100% à la commande → "Paiement intégral à la commande : pratique illégale pour travaux > 3 000 €."
- SIRET absent → "SIRET absent — impossible de vérifier l'entreprise."
- Santé CRITICAL → "Procédure judiciaire détectée (BODACC) — risque élevé."

missingItems (uniquement les éléments ABSENTS des données fournies) :
- TECHNIQUE : vérifier présence de "Dépose", "Évacuation", "Nettoyage" selon ${workTypesStr}.
- NORMES : mentionner les DTU ou normes manquantes pour ${workTypesStr}.
- AIDES : si travaux éligibles aux aides énergétiques et isRge = false → signaler l'inéligibilité.

expertVerdict (2-3 phrases max) :
- Recommandation claire : Signer / Négocier / Refuser.
- Mentionner le point fort principal et le risque critique s'il existe.
- Justifier le prix en comparant explicitement aux références prixUnitaires du marketRange.

FORMAT JSON STRICT :
{
  "titre": string,
  "globalScore": number (0-100),
  "expertVerdict": string,
  "priceFeeling": "COHERENT"|"ELEVE"|"BAS"|"NON_EVALUABLE",
  "materialQuality": "HAUTE"|"CORRECTE"|"BASSE"|"NON_PRECISÉE",
  "strengths": string[],
  "redFlags": string[]
  "missingItems": string[]
}

Instruction finale : Sois strict et factuel. Ne signaler que ce qui est présent ou absent dans les données. Si aucun problème, retourner des tableaux vides [].`;
}
