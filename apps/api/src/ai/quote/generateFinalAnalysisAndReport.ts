import type OpenAI from "openai";

export async function generateFinalAnalysisAndReport({
	technicalAnalysis,
	openai,
	healthInfo,
	simulation,
	rgeInfo,
	ctx,
}: {
	technicalAnalysis: any;
	openai: OpenAI;
	healthInfo?: {
		siretValid: boolean;
		healthStatus: "OK" | "CRITICAL";
		message: string;
		lastProcedureType?: string;
	};
	simulation?: any;
	rgeInfo?: { isRge: boolean; message: string; certifications: any[] };
	ctx: any; // Ton contexte contenant la catégorie
}) {
	// On passe l'objet complet au builder de prompt
	const systemPrompt = buildCombinedPrompt({
		technicalAnalysis,
		healthInfo,
		rgeInfo,
		simulation,
		category: ctx.category, // On injecte la catégorie ici
	});

	const messages = [
		{ role: "system" as const, content: systemPrompt },
		{
			role: "user" as const,
			content: `Analyse technique complète:
${JSON.stringify(technicalAnalysis, null, 2)}

Données légales et certifications:
${JSON.stringify({ healthInfo, rgeInfo }, null, 2)}

Génère le score global final et le verdict final. Réponds UNIQUEMENT en JSON valide.`,
		},
	];

	const res = await openai.chat.completions.create({
		model: "gpt-4o-mini",
		messages: messages as any,
		response_format: { type: "json_object" },
		temperature: 0.2,
	});

	const content = res.choices[0]?.message?.content;
	if (!content) {
		throw new Error("OpenAI n'a renvoyé aucun contenu pour l'analyse finale");
	}

	const result = JSON.parse(content);

	return {
		...technicalAnalysis,
		expertAnalysis: {
			...technicalAnalysis.expertAnalysis,
			globalScore: result.globalScore,
		},
		expertVerdict: result.expertVerdict,
	};
}

const CATEGORY_RULESETS: Record<string, string> = {
	building: `
🚨 CATÉGORIE HABITAT (RÉNOVATION ÉNERGÉTIQUE) :
- Le label RGE est CRUCIAL. Si isRge est FALSE :
    - Applique un MALUS de 20 points sur le score global.
    - Le verdict DOIT mentionner l'inéligibilité aux aides (MaPrimeRénov, CEE).
- Si isRge est TRUE : Bonus de 5 points et confirmer l'éligibilité aux aides.`,

	garden: `
🚨 CATÉGORIE JARDIN / EXTÉRIEUR :
- Le label RGE peut s'appliquer (ex: abris solaires, forage). Si pertinent et absent :
    - Applique un MALUS de 10 points.
    - Mentionne la perte potentielle d'aides locales.`,

	auto: `
🚨 CATÉGORIE AUTOMOBILE :
- Ignore totalement le statut RGE.
- Concentre-toi sur la cohérence des pièces détachées et le taux horaire de la main d'œuvre par rapport aux standards du marché.`,

	it: `
🚨 CATÉGORIE IT / DIGITAL :
- Ignore totalement le statut RGE.
- Vérifie la clarté des livrables et les clauses de maintenance/support.`,
};

export function buildCombinedPrompt({
	technicalAnalysis,
	healthInfo,
	rgeInfo,
	simulation,
	category,
}: {
	technicalAnalysis: any;
	healthInfo?: {
		siretValid: boolean;
		healthStatus: "OK" | "CRITICAL";
		message: string;
		lastProcedureType?: string;
	};
	rgeInfo?: { isRge: boolean; message: string; certifications: any[] };
	simulation?: any;
	category: string;
}) {
	const isCritical = healthInfo?.healthStatus === "CRITICAL";
	const noHealthCheck = !healthInfo || !healthInfo.siretValid;
	const isRge = rgeInfo?.isRge || false;
	const categoryRules =
		CATEGORY_RULESETS[category] || "Ignore le statut RGE pour cette catégorie.";

	return `Tu es un expert qui finalise une analyse de devis pour la catégorie : ${category.toUpperCase()}.

DONNÉES TECHNIQUES ANALYSÉES :
${JSON.stringify(technicalAnalysis, null, 2)}

VÉRIFICATIONS LÉGALES :
${
	healthInfo
		? `
- Santé légale : ${isCritical ? "🔴 CRITIQUE" : "✅ OK"}
- Message : ${healthInfo.message}
- Type de procédure : ${healthInfo.lastProcedureType || "Aucune"}
`
		: "⚠️ Aucune vérification SIRET effectuée (SIRET absent ou invalide)"
}
- Détails RGE : ${rgeInfo?.message || "Non vérifié"}
- Statut RGE : ${isRge ? "✅ OUI" : "❌ NON"}
${isRge ? `- Certifications : ${JSON.stringify(rgeInfo?.certifications)}` : ""}

${
	simulation
		? `
SIMULATION DISPONIBLE :
- Min: ${simulation.chiffrage?.fourchetteEstimation?.min || "N/A"} €
- Max: ${simulation.chiffrage?.fourchetteEstimation?.max || "N/A"} €
- Devis reçu: ${technicalAnalysis.extraction?.totalTtc || "N/A"} €
`
		: ""
}

---
RÈGLES MÉTIERS SPÉCIFIQUES À LA CATÉGORIE :
${categoryRules}
---

MISSION : Générer un SCORE GLOBAL et un VERDICT FINAL en prenant en compte :
1. La qualité technique du devis (prix, matériaux, détails)
2. La santé légale de l'entreprise (CRITICAL vs OK)
3. Les comparaisons avec simulation si disponible
4. Les risques identifiés

RÈGLES DE SCORING :
${
	isCritical
		? `
🚨 SANTÉ LÉGALE CRITIQUE :
- globalScore = 0 OBLIGATOIREMENT
- expertVerdict doit être une alerte forte
- Recommande de NE PAS SIGNER
- Explique le risque de perte financière
`
		: noHealthCheck
			? `
⚠️ VÉRIFICATION LÉGALE IMPOSSIBLE :
- Pénaliser le score de 10 à 20 points
- Indiquer que la santé légale n'a pas pu être vérifiée
- Recommander une vérification manuelle
`
			: `
✅ SANTÉ LÉGALE OK :
- Score basé UNIQUEMENT sur aspects techniques
- 60-100 selon qualité, prix, détails
- Verdict peut être positif si tout ok techniquement
`
}

FORMAT RÉPONSE JSON OBLIGATOIRE :

{
  "globalScore": 0,
  "expertVerdict": "Explication claire et actionnable du verdict"
}

EXEMPLES DE VERDICT :

Si score = 0 (CRITICAL) :
"🚨 DANGER : Cette entreprise est en redressement judiciaire. Toute signature ou versement d'acompte présente un risque très élevé de perte totale des fonds. Nous déconseillons FORMELLEMENT ce devis."

Si score = 0 (pas de vérif) :
"⚠️ Le SIRET n'a pas pu être vérifié. Bien que le devis soit techniquement correct, il est recommandé de vérifier la validité de l'entreprise avant signature."

Si score = 85 (OK légal, bon devis) :
"Ce devis est de bonne qualité avec une entreprise vérifiée et en bonne santé. Vous pouvez signer en confiance."

Si score = 50 (OK légal, devis moyen) :
"L'entreprise est sérieuse, mais le devis manque de détails et présente quelques alertes techniques. Demandez des précisions avant signature."

RÈGLES CRITIQUES :
- ⚠️ Si CRITICAL → score = 0, point final
- ⚠️ Le verdict doit être HONNÊTE et ACTIONNABLE
- ⚠️ Ne cache jamais les risques
- ⚠️ Réponds UNIQUEMENT en JSON valide
`;
}
