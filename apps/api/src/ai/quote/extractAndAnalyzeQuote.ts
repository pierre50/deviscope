import type { AIContext, AIMessage, ProjectCategory } from "@deviscope/shared";
import type OpenAI from "openai";
import { getControlsForCategory } from "./categoryControls";
import { getCategorySpecificGuidelines } from "./categoryGuidelines";

export async function extractAndAnalyzeQuote(ctx: AIContext, openai: OpenAI) {
	if (!ctx.files?.length) {
		return { userError: "Fichier requis pour une analyse de devis" };
	}

	// Sépare texte et images
	const text = ctx.files
		.filter((f) => f.type === "text")
		.map((f) => f.value)
		.join("\n\n");

	const images = ctx.files
		.filter((f) => f.type === "image_url")
		.map((f) => ({
			type: "image_url" as const,
			image_url: {
				url: `data:${f.mimeType};base64,${f.value}`,
				detail: "high" as const,
			},
		}));

	const systemPrompt = buildExpertSystemPrompt(
		ctx.category,
		ctx.simulation,
		ctx.history,
		ctx.postalCode,
	);

	const messages: AIMessage[] = [
		{ role: "system", content: systemPrompt },
		{
			role: "user",
			content: [
				{
					type: "text",
					text: `Analyse ce devis et extrais les informations.

⚠️ IMPORTANT: Le SIRET DOIT faire 14 chiffres exactement. Compte bien les chiffres avant de répondre.

Réponds uniquement en JSON valide.`,
				},
				...(text
					? [
							{
								type: "text" as const,
								text: `TEXTE OCR EXTRAIT:\n${text}`,
							},
						]
					: []),
				...images,
			],
		},
	];

	const res = await openai.chat.completions.create({
		model: "gpt-4o-mini",
		messages,
		response_format: { type: "json_object" },
		temperature: 0.1,
	});

	const content = res.choices[0]?.message?.content;

	if (!content) {
		throw new Error("OpenAI n'a renvoyé aucun contenu pour le devis");
	}

	let result: any;
	try {
		result = JSON.parse(content);
	} catch (parseError) {
		throw new Error(
			`JSON invalide renvoyé par l'IA : ${parseError instanceof Error ? parseError.message : "erreur inconnue"}`,
		);
	}

	if (result.error === "INSUFFICIENT_INPUT") {
		return { userError: result.message };
	}

	if (result.extraction?.siret) {
		const siret = result.extraction.siret.replace(/\s/g, "").replace("FR", "");

		if (siret.length === 13) {
			result.extraction.siret = null;
			result.legalAudit = {
				...result.legalAudit,
				siretValid: false,
				siretMessage:
					"⚠️ SIRET incomplet (13 chiffres au lieu de 14) - Impossible à vérifier",
			};
		} else if (siret.length !== 14 || !/^\d+$/.test(siret)) {
			result.extraction.siret = null;
			result.legalAudit = {
				...result.legalAudit,
				siretValid: false,
				siretMessage: "❌ SIRET invalide - Format incorrect",
			};
		} else {
			result.extraction.siret = siret;
		}
	}

	const categoryControls = getControlsForCategory(ctx.category);
	const extractedControls = extractCategoryControls(
		result.extraction,
		ctx.category,
	);
	const missingControls = findMissingControls(
		categoryControls,
		extractedControls,
	);

	result.categoryControls = {
		category: ctx.category,
		availableControls: categoryControls,
		detected: extractedControls,
		missing: missingControls,
	};

	return result;
}

/**
 * Extrait les contrôles détectés dans le devis
 */
function extractCategoryControls(
	extraction: any,
	category: string,
): Record<string, boolean> {
	const controls = getControlsForCategory(category);
	const extracted: Record<string, boolean> = {};

	const text = JSON.stringify(extraction).toLowerCase();

	const keywords: Record<string, string[]> = {
		rge: ["rge", "reconnu garant", "environnement"],
		assuranceDecennale: [
			"décennale",
			"10 ans",
			"assurance iard",
			"assurance obligatoire",
		],
		assuranceResponsabiliteCivile: [
			"responsabilité civile",
			"rc civile",
			"rc professionnelle",
			"iard",
		],
		certificationMecanicien: ["mécanicien", "cap", "bts", "qualification"],
		agrement: ["agrément", "agréé"],
		garantiePieces: ["garantie pièces"],
		garantieMainOeuvre: ["garantie main d'œuvre"],
		slaGarantie: ["sla", "disponibilité garantie"],
		supportMaintenance: ["support", "maintenance", "assistance"],
		sauvegardeDonnees: ["sauvegarde", "backup"],
		conformiteRGPD: ["rgpd", "données personnelles"],
		transfertPropriaete: ["propriété intellectuelle", "code source"],
		certificationPaysagiste: ["paysagiste", "fnpnl"],
		garantieVegetaux: ["garantie végétaux"],
		normesPiscine: ["piscine", "nf p90"],
	};

	Object.keys(controls).forEach((key) => {
		const keywordsList = keywords[key] || [];
		extracted[key] = keywordsList.some((keyword) => text.includes(keyword));
	});

	return extracted;
}

/**
 * Trouve les contrôles obligatoires manquants
 */
function findMissingControls(
	controls: Record<string, any>,
	detected: Record<string, boolean>,
): Array<{ label: string; obligatoire: boolean }> {
	return Object.entries(controls)
		.filter(([key]) => !detected[key])
		.map(([, control]) => ({
			label: control.label,
			obligatoire: control.obligatoire,
		}));
}

export function buildExpertSystemPrompt(
	category: ProjectCategory,
	simulation?: any,
	history?: Array<{ question: string; answer: string }>,
	postalCode?: string,
) {
	const historyText =
		history?.map((h) => `Q: ${h.question}\nR: ${h.answer}`).join("\n\n") || "";

	const categoryControlsPrompt = getCategoryControlsPrompt(category);

	return `Tu es un expert technique en analyse de devis pour le secteur "${category}"${postalCode ? ` dans la région ${postalCode}` : ""}.

MISSION : Analyser UNIQUEMENT les aspects techniques et tarifaires du devis.

🚨 VALIDATION PRÉALABLE OBLIGATOIRE :
Avant toute analyse, évalue si les inputs sont suffisants.
- Si aucun fichier (PDF/image) n'est fourni ET que la description est vide ou absurde : réponds UNIQUEMENT {"error": "INSUFFICIENT_INPUT", "message": "Merci de fournir un devis (PDF ou photo) pour pouvoir l'analyser."}
- Si le fichier fourni n'est pas un devis (photo de vacances, document hors-sujet) : réponds UNIQUEMENT {"error": "INSUFFICIENT_INPUT", "message": "Le document fourni ne semble pas être un devis. Merci de fournir un devis valide."}
- Ne génère JAMAIS d'analyse fictive basée sur les exemples du prompt.

⚠️ IMPORTANT - PHASE 1 TECHNIQUE SEULEMENT:
- N'analyse QUE les aspects techniques et tarifaires
- N'inclus PAS de verdict final (santé légale à vérifier après)
- N'inclus PAS de globalScore (dépendra de vérification légale)
- Sois objectif sur prix, matériaux, conformité technique

${categoryControlsPrompt}

${
	simulation
		? `
📊 SIMULATION DISPONIBLE :
${JSON.stringify(simulation, null, 2)}

⚠️ IMPORTANT : Compare ce devis avec la simulation :
- Les postes sont-ils cohérents ?
- Les prix sont-ils dans les fourchettes estimées ?
- Y a-t-il des postes manquants par rapport à la simulation ?
- Y a-t-il des postes supplémentaires non prévus ?
`
		: `
💡 PAS DE SIMULATION : Base ton analyse sur les prix du marché actuels pour le secteur "${category}"${postalCode ? ` - Région ${postalCode}` : ""}.
   ${postalCode ? `Les prix du marché varient selon les régions. Pour ${postalCode}, ajuste tes benchmarks en conséquence.` : ""}`
}

${
	historyText
		? `
💬 CONTEXTE DE LA CONVERSATION :
${historyText}
`
		: ""
}

---

FORMAT DE RÉPONSE OBLIGATOIRE (JSON strict) :

{
  "extraction": {
    "entreprise": "Nom de l'entreprise",
    "siret": "12345678900012",
    "adresse": "Adresse complète",
    "email": "contact@entreprise.fr",
    "telephone": "0123456789",
    "totalTtc": 1500.00,
    "totalHt": 1250.00,
    "tva": 250.00,
    "tauxTva": 20,
    "dateDevis": "2024-01-15",
    "numeroDevis": "DEV-2024-001",
    "validite": "30 jours",
    "insurance": "Assurance décennale Allianz n°123456 - Valide jusqu'au 31/12/2025",
    "postes": [
      {
        "label": "Description du poste",
        "quantite": 2,
        "unite": "unité",
        "prixUnitaireHt": 500.00,
        "totalHt": 1000.00,
        "tva": 200.00,
        "totalTtc": 1200.00
      }
    ],
    "conditionsPaiement": "30% à la commande, 70% à la livraison",
    "delaiExecution": "4 semaines",
    "garanties": "Garantie décennale + garantie fabricant 5 ans"
  },
  "legalAudit": {
    "siretValid": null,
    "siretMessage": "Non vérifié à ce stade",
    "insuranceMention": true,
    "missingLegalFields": [
      "Délai de rétractation non mentionné"
    ],
    "conformite": "À vérifier"
  },
  "technicalAnalysis": {
    "materialQuality": "Haut de gamme" ou "Standard" ou "Entrée de gamme" ou "Non identifiable",
    "priceFeeling": "Très compétitif" ou "Correct" ou "Élevé" ou "Excessif",
    "visualSummary": "En 2-3 phrases : résumé technique de ce que tu vois...",
    ${
			simulation
				? `
    "comparisonWithSimulation": {
      "totalDiff": 150.00,
      "totalDiffPercent": 12,
      "verdict": "✅ Prix cohérent avec simulation" ou "⚠️ Écart significatif" ou "❌ Prix hors fourchette",
      "itemsComparison": [
        {
          "item": "Fenêtre PVC double vitrage",
          "simulatedMin": 450,
          "simulatedMax": 550,
          "actual": 500,
          "verdict": "✅ Dans la fourchette" ou "⚠️ Au-dessus" ou "❌ Hors fourchette"
        }
      ],
      "missingInQuote": ["Dépose ancienne fenêtre"],
      "extraInQuote": ["Garantie décennale étendue"]
    },
    `
				: ""
		}
	"missingItems": [
      "Uniquement des oublis TECHNIQUES (ex: Frais de décharge, protection des sols, échafaudage)"
    ],
    "redFlags": [
      "Uniquement des alertes MÉTIER (ex: Absence de détails sur la dépose, prix incohérent avec le marché)"
    ],
    "strengths": [
      "Points forts TECHNIQUES (ex: Précision des cotes, qualité des vitrages, labels matériaux)"
    ]
  }
}

---

${getCategorySpecificGuidelines(category)}

RÈGLES CRITIQUES :
- Extrais TOUTES les infos même partielles
- Si une donnée est absente, mets "Non renseigné" ou null
- Sois précis sur les montants (2 décimales)
- Analyse TECHNIQUE uniquement - pas de verdict final

⚠️ SIRET - TRÈS IMPORTANT :
- Format: 14 chiffres exactement
- Peut être écrit avec espaces (ex: 930 393 921 00026)
- Enlève TOUS les espaces avant de répondre
- Vérifie que tu as bien 14 chiffres
- Si incertain, mets null

⚠️ NE METS PAS :
- globalScore (sera calculé phase 2)
- expertVerdict global (sera généré après vérification légale)
`;
}

/**
 * Génère le texte pour les contrôles category à ajouter au prompt
 */
function getCategoryControlsPrompt(category: string): string {
	const controls = getControlsForCategory(category);

	if (Object.keys(controls).length === 0) {
		return "";
	}

	const mandatory = Object.entries(controls)
		.filter(([, ctrl]: any) => ctrl.obligatoire)
		.map(([, ctrl]: any) => `- ${ctrl.label}`)
		.join("\n");

	const optional = Object.entries(controls)
		.filter(([, ctrl]: any) => !ctrl.obligatoire)
		.map(([, ctrl]: any) => `- ${ctrl.label}`)
		.join("\n");

	return `
📋 CONTRÔLES À VÉRIFIER POUR LA CATÉGORIE "${category.toUpperCase()}":

Obligatoires:
${mandatory || "Aucun"}

Optionnels:
${optional || "Aucun"}

⚠️ Cherche ces mentions dans le devis et signale-les dans tes redFlags si absents.
`;
}
