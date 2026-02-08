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
		historique?: Array<{
			type: string;
			date: string;
			daysAgo: number;
		}>;
	};
	simulation?: any;
	rgeInfo?: { isRge: boolean; message: string; certifications: any[] };
	ctx: any;
}) {
	const systemPrompt = buildCombinedPrompt({
		technicalAnalysis,
		healthInfo,
		rgeInfo,
		simulation,
		category: ctx.category,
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
		historique?: Array<{
			type: string;
			date: string;
			daysAgo: number;
		}>;
	};
	rgeInfo?: { isRge: boolean; message: string; certifications: any[] };
	simulation?: any;
	category: string;
}) {
	const isCritical = healthInfo?.healthStatus === "CRITICAL";
	const noHealthCheck = !healthInfo || !healthInfo.siretValid;
	const isRge = rgeInfo?.isRge || false;
	const hasRecidive = (healthInfo?.historique?.length || 0) > 1;
	const categoryRules =
		CATEGORY_RULESETS[category] || "Ignore le statut RGE pour cette catégorie.";

	// ✅ NOUVEAU: Récupérer les contrôles manquants
	const missingMandatoryControls = (
		technicalAnalysis.categoryControls?.missing || []
	)
		.filter((m: any) => m.obligatoire)
		.map((m: any) => m.label);

	let historiqueTxt = "";
	if (healthInfo?.historique && healthInfo.historique.length > 0) {
		historiqueTxt = `

HISTORIQUE BODACC (${healthInfo.historique.length} procédures):
${healthInfo.historique
	.map((h) => `  - ${h.type} le ${h.date} (${h.daysAgo} jours)`)
	.join("\n")}

${hasRecidive ? "⚠️ RÉCIDIVE DÉTECTÉE - L'entreprise a eu PLUSIEURS procédures" : ""}`;
	}

	// ✅ NOUVEAU: Texte pour contrôles manquants
	let controlsMissingTxt = "";
	if (missingMandatoryControls.length > 0) {
		controlsMissingTxt = `

CONTRÔLES OBLIGATOIRES MANQUANTS :
${missingMandatoryControls.map((c) => `  ⚠️ ${c}`).join("\n")}

Ces contrôles sont LÉGALEMENT OBLIGATOIRES pour la catégorie "${category}".
`;
	}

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
${historiqueTxt}
`
		: "⚠️ Aucune vérification SIRET effectuée (SIRET absent ou invalide)"
}
- Détails RGE : ${rgeInfo?.message || "Non vérifié"}
- Statut RGE : ${isRge ? "✅ OUI" : "❌ NON"}
${isRge ? `- Certifications : ${JSON.stringify(rgeInfo?.certifications)}` : ""}

${controlsMissingTxt}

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
3. L'historique BODACC (récidive = très risqué)
4. Les contrôles obligatoires manquants (RGE, assurance, etc)
5. Les certifications RGE si applicables
6. Les comparaisons avec simulation si disponible

RÈGLES DE SCORING :
${
	isCritical && hasRecidive
		? `
🚨 RÉCIDIVE + SANTÉ CRITIQUE :
- globalScore = 0 OBLIGATOIREMENT
- expertVerdict = alerte très sévère
- L'entreprise a DÉJÀ eu des problèmes et EN A ACTUELLEMENT
- Recommande de NE PAS SIGNER
`
		: isCritical
			? `
🔴 SANTÉ LÉGALE CRITIQUE :
- globalScore = 0 OBLIGATOIREMENT
- expertVerdict doit être une alerte forte
- Recommande de NE PAS SIGNER
- Explique le risque de perte financière
`
			: hasRecidive
				? `
⚠️ RÉCIDIVE DÉTECTÉE (mais santé OK maintenant):
- Pénalise le score de 20-30 points
- C'est un signal d'alerte majeur
- La note ne peut pas dépasser 60/100
`
				: missingMandatoryControls.length > 0
					? `
⚠️ CONTRÔLES OBLIGATOIRES MANQUANTS (${missingMandatoryControls.join(", ")}):
- Pénalise le score de 20-40 points selon le nombre et la criticité
- Ces contrôles sont LÉGALEMENT OBLIGATOIRES
- La note ne peut pas dépasser 65/100
- Le verdict DOIT mentionner lesquels manquent et leur impact:
  * RGE manquant → Inéligibilité aux aides publiques
  * Assurance décennale manquante → Risque légal et financier
  * Autres contrôles → Impact selon la catégorie
`
					: noHealthCheck
						? `
⚠️ VÉRIFICATION LÉGALE IMPOSSIBLE :
- Pénaliser le score de 10 à 20 points
- Indiquer que la santé légale n'a pas pu être vérifiée
- Recommander une vérification manuelle
`
						: `
✅ SANTÉ LÉGALE OK (pas de récidive, tous les contrôles présents):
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

Si score = 0 (CRITICAL + RÉCIDIVE) :
"🚨 DANGER EXTRÊME : Cette entreprise est en redressement judiciaire ET a déjà eu des procédures par le passé. NE PAS SIGNER - Risque de perte totale des fonds."

Si score = 0 (CRITICAL seul) :
"🚨 DANGER : Cette entreprise est en redressement judiciaire. Toute signature ou versement d'acompte présente un risque très élevé de perte totale des fonds. Nous déconseillons FORMELLEMENT ce devis."

Si score = 40 (CONTRÔLES MANQUANTS) :
"⚠️ ATTENTION : Le devis présente plusieurs manques légaux obligatoires pour la catégorie. Notamment l'absence de certification RGE rend le projet inéligible aux aides publiques, et l'absence d'assurance décennale pose un risque légal. Exigez ces garanties avant de signer."

Si score = 40 (RÉCIDIVE sans santé critique) :
"⚠️ ATTENTION : L'entreprise a eu une ou plusieurs procédures légales par le passé. Bien que le devis soit techniquement correct, cet historique présente un risque. Exigez des garanties solides."

Si score = 85 (OK, RGE valide) :
"Ce devis est de bonne qualité avec une entreprise vérifiée, en bonne santé, et certifiée RGE. Vous pouvez signer en confiance et bénéficier des aides (MaPrimeRénov, CEE)."

Si score = 50 (OK légal, devis moyen) :
"L'entreprise est sérieuse, mais le devis manque de détails et présente quelques alertes techniques. Demandez des précisions avant signature."

RÈGLES CRITIQUES :
- ⚠️ Si CRITICAL → score = 0
- ⚠️ Si RÉCIDIVE → score ≤ 60
- ⚠️ Si contrôles obligatoires manquants → score ≤ 65
- ⚠️ Applique les malus RGE selon la catégorie
- ⚠️ Le verdict doit être HONNÊTE et ACTIONNABLE
- ⚠️ Ne cache jamais les risques
- ⚠️ Mentionne TOUJOURS les contrôles manquants dans le verdict
- ⚠️ Réponds UNIQUEMENT en JSON valide
`;
}
