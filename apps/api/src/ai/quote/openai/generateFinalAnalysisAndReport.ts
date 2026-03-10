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

	const activeWorkTypes: Array<{ workType: string }> =
		quoteAnalysis.classification?.activeWorkTypes ?? [];

	const postes =
		quoteAnalysis.extraction?.postes
			?.filter((p: any) => p.label && p.label.length < 100)
			.map((p: any) => ({
				label: p.label,
				prixUnitaireHt: p.prixUnitaireHt,
				estVague: p.estVague,
				estPhantom: p.estPhantom,
			})) ?? [];

	// Références marché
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

	const qualitativeData = {
		// Ce que GPT doit analyser
		standing: quoteAnalysis.classification?.standing,
		activeWorkTypes,
		postes,
		marketRange,
		totalHt: quoteAnalysis.extraction?.totalHt ?? 0,
		garanties: quoteAnalysis.extraction?.garanties,
		incoherences: quoteAnalysis.extraction?.incoherences ?? [],

		// Contexte légal pour missingItems
		isRge: rgeInfo?.isRge ?? false,
		delaiExecution: quoteAnalysis.extraction?.delaiExecution,
		assurances: quoteAnalysis.legalAudit?.assurances ?? [],
		ecoContribution: quoteAnalysis.extraction?.ecoContribution,
		mediateur: quoteAnalysis.extraction?.mediateur,

		// Contexte pour l'expertVerdict
		siretValid: healthInfo?.siretValid ?? false,
		healthStatus: healthInfo?.healthStatus ?? "OK",
		procedureCount: healthInfo?.historique?.length ?? 0,
		acomptePercent: quoteAnalysis.extraction?.acompte?.percent ?? null,
		remise: quoteAnalysis.extraction?.remise ?? null,
	};

	const systemPrompt = buildQualitativePrompt(
		context,
		quoteAnalysis.classification,
	);
	const userPrompt = JSON.stringify(qualitativeData);

	const res = await openai.chat.completions.create({
		model: "gpt-4o-mini",
		messages: [
			{ role: "system", content: systemPrompt },
			{ role: "user", content: userPrompt },
		],
		response_format: { type: "json_object" },
		temperature: 0.2,
		max_tokens: 1000,
	});

	const content = res.choices[0]?.message?.content;
	if (!content) throw new Error("No content returned from OpenAI");

	const result = JSON.parse(content);

	return {
		result: {
			...quoteAnalysis,
			titre: result.titre,
			expertAnalysis: {
				priceFeeling: result.priceFeeling,
				materialQuality: result.materialQuality,
				missingItems: result.missingItems ?? [],
				expertVerdict: result.expertVerdict,
			},
		},
		fullPromptCapture: {
			system: systemPrompt,
			user: userPrompt,
		},
	};
}

function buildQualitativePrompt(
	context: AIContext,
	classification?: any,
): string {
	const workTypesStr =
		classification?.activeWorkTypes?.map((w: any) => w.workType).join(", ") ||
		"construction générale";

	return `Tu es un expert auditeur en devis de construction, spécialisé en : ${workTypesStr}.

Ton rôle : analyser UNIQUEMENT les aspects qualitatifs du devis. Le scoring et les redFlags déterministes sont calculés séparément.

ANALYSE DES PRIX (priceFeeling) :
- Croiser les postes avec les prixUnitaires de référence du marketRange.
- COHERENT : prix majoritairement dans [min, max]
- ELEVE : prix majoritairement > max
- BAS : prix majoritairement < min — risque matériaux low-cost ou sous-traitance non déclarée
- NON_EVALUABLE : postes sans prix unitaires ou marketRange vide
- Prix élevé ACCEPTABLE si standing = LUXE.
- Appliquer la règle "verification" de chaque workType.

ANALYSE QUALITÉ MATÉRIAUX (materialQuality) :
- Inférer depuis les labels ET les prix unitaires croisés avec marketRange.
- HAUTE : prix > max ET/OU matériaux premium (alu, triple vitrage, laiton, grand format...)
- CORRECTE : prix dans [min, max], matériaux standards
- BASSE : prix < min ET/OU matériaux entrée de gamme explicitement mentionnés
- NON_PRECISÉE : aucun croisement possible ET pas d'indication matériaux
- Ne PAS inférer depuis la description générale.

ÉLÉMENTS MANQUANTS (missingItems) — uniquement ce qui est ABSENT :
- Postes techniques manquants selon ${workTypesStr} (dépose, évacuation, nettoyage, protection chantier...)
- Normes/DTU manquants pour ${workTypesStr}
- Si isRge = false et travaux éligibles → signaler l'inéligibilité aux aides
- Si ecoContribution = null et travaux menuiserie/rénovation → "Éco-contribution REP PMCB non mentionnée (obligatoire)"
- Si mediateur = null → "Médiateur de la consommation non mentionné (mention obligatoire depuis 2016)"
- Postes vagues (estVague = true) → signaler le manque de détail
- Postes fantômes (estPhantom = true) → signaler l'incohérence de prix
- Incohérences détectées (incoherences[]) → les inclure

EXPERT VERDICT (2-3 phrases max) :
- Ne pas mentionner de recommendation (calculée séparément).
- Mentionner le point fort principal et le risque critique s'il existe.
- Justifier le prix en comparant aux références marketRange.
- Rester factuel et concis.

TITRE : 4-6 mots décrivant le type de travaux (ex: "Remplacement Menuiseries PVC Double Vitrage").

FORMAT JSON STRICT :
{
  "titre": string,
  "expertVerdict": string,
  "priceFeeling": "COHERENT" | "ELEVE" | "BAS" | "NON_EVALUABLE",
  "materialQuality": "HAUTE" | "CORRECTE" | "BASSE" | "NON_PRECISÉE",
  "missingItems": string[]
}

Sois strict et factuel. Si aucun élément manquant, retourner [].`;
}
