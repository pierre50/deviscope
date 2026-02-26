import type { AIContext, AIMessage, ProjectCategory } from "@deviscope/shared";
import type OpenAI from "openai";
import { AVAILABLE_WORKTYPES } from "../helpers/getWorkTypes";
import { BUILDING_CONTROLS } from "./categoryControls";

export async function extractAndAnalyzeQuote(ctx: AIContext, openai: OpenAI) {
	if (!ctx.files?.length) {
		return { userError: "Fichier requis pour une analyse de devis" };
	}
	const images = ctx.files
		.filter((file) => file.type === "image_url")
		.map((file) => ({
			type: "image_url" as const,
			image_url: {
				url: `data:${file.mimeType};base64,${file.value}`,
				detail: "high" as const,
			},
		}));

	const messages: AIMessage[] = [
		{
			role: "system",
			content: buildExpertSystemPrompt(ctx.category, ctx.postalCode),
		},
		{
			role: "user",
			content: [
				{ type: "text", text: "Extract structured data. JSON only." },
				...images,
			],
		},
	];

	const res = await openai.chat.completions.create({
		model: "gpt-4o",
		messages,
		response_format: { type: "json_object" },
		temperature: 0.1,
		max_tokens: 2500,
	});

	const content = res.choices[0]?.message?.content;
	if (!content) throw new Error("No content returned from OpenAI");

	let result: any;
	try {
		result = JSON.parse(content);
	} catch {
		throw new Error("Invalid JSON returned by OpenAI");
	}

	if (result.error === "INSUFFICIENT_INPUT") {
		return { userError: result.message };
	}

	// Backend SIRET normalization
	if (result.extraction?.siret) {
		result.extraction.siret = result.extraction.siret.replace(/\D/g, "");
		if (result.extraction.siret.length !== 14) {
			result.extraction.siret = null;
		}
	}

	// Backend SIREN normalization
	if (result.extraction?.siren) {
		result.extraction.siren = result.extraction.siren.replace(/\D/g, "");
		if (result.extraction.siren.length !== 9) {
			result.extraction.siren = null;
		}
	}

	// Calcul totalTtc par poste si absent (devis sans colonne TTC)
	if (result.extraction?.postes) {
		const tauxTva = result.extraction.tauxTva ?? 0;
		result.extraction.postes = result.extraction.postes.map((p: any) => ({
			...p,
			totalTtc:
				p.totalTtc && p.totalTtc !== 0
					? p.totalTtc
					: p.totalHt != null
						? Math.round(p.totalHt * (1 + tauxTva / 100) * 100) / 100
						: null,
		}));
	}

	// Category controls detection (backend only)
	const detected = extractCategoryControls(
		result.extraction,
		result.legalAudit,
	);

	result.categoryControls = {
		category: ctx.category,
		detected,
		missing: findMissingControls(BUILDING_CONTROLS, detected),
	};

	return result;
}

function extractCategoryControls(
	extraction: any,
	legalAudit: any,
): Record<string, boolean> {
	// On scanne aussi legalAudit pour les assurances extraites par GPT
	const text = (
		JSON.stringify(extraction) + JSON.stringify(legalAudit ?? {})
	).toLowerCase();

	const keywords: Record<string, string[]> = {
		rge: ["rge", "qualibat"],
		assuranceDecennale: [
			"décennale",
			"decennale",
			"garantie décennale",
			"10 ans",
		],
		garantieFinanciere: ["garantie financière", "garantie financiere"],
		certificatConformite: ["nf ", "certification nf", "conformité nf"],
		performanceThermique: ["rt2012", "re2020", "performance thermique"],
		detaiAssuranceIncendie: ["assurance incendie", "incendie matériaux"],
	};

	return Object.fromEntries(
		Object.keys(BUILDING_CONTROLS).map((key) => [
			key,
			(keywords[key] || []).some((kw) => text.includes(kw)),
		]),
	);
}

function findMissingControls(
	controls: Record<string, any>,
	detected: Record<string, boolean>,
) {
	return Object.entries(controls)
		.filter(([key]) => !detected[key])
		.map(([, ctrl]) => ({
			label: ctrl.label,
			obligatoire: ctrl.obligatoire,
		}));
}

export function buildExpertSystemPrompt(
	category: ProjectCategory,
	postalCode?: string,
): string {
	return `You extract structured data from a French construction quote.

Category: ${category.toUpperCase()}${postalCode ? ` - ${postalCode}` : ""}

If the document is not a valid quote:
{"error":"INSUFFICIENT_INPUT","message":"Valid quote required."}

Return strict JSON:

{
  "extraction": {
    "entreprise": string,
    "siret": string|null,
    "siren": string|null,
    "adresse": string|null,
    "email": string|null,
    "telephone": string|null,
    "totalTtc": number|null,
    "totalHt": number|null,
    "tva": number|null,
    "tauxTva": number|null,
    "dateDevis": string|null,
    "numeroDevis": string|null,
    "validite": string|null,
    "postes": [
      {
        "label": string,
        "quantite": number|null,
        "unite": string|null,
        "prixUnitaireHt": number|null,
        "totalHt": number|null,
        "tva": number|null,
        "totalTtc": number|null
      }
    ],
    "conditionsPaiement": string|null,
    "delaiExecution": string|null,
    "garanties": string|null
  },
  "classification": {
    "intent": "REPARATION" | "PROJET",
    "activeWorkTypes": [
      {
        "workType": string,
        "confidence": number,
        "pourcentage": number
      }
    ],
    "standing": "LUXE" | "STANDARD" | "BAS",
    "complexity": "simple" | "moyenne" | "complexe"
  },
  "technicalAnalysis": {
    "visualSummary": string,
    "materialQuality": "HAUTE" | "CORRECTE" | "BASSE" | "NON_PRECISÉE"
  },
  "legalAudit": {
    "insuranceMention": boolean,
    "missingLegalFields": string[],
    "assurances": [
      {
        "type": string,
        "assureur": string|null,
        "numeroPolice": string|null,
        "validiteJusquau": string|null
      }
    ]
  }
}

Rules:
- ALL text fields must be in French
- JSON only, no explanations
- Missing fields = null
- Numeric values only (no units in numbers)
- SIRET: 14 digits after keyword "Siret" or "SIRET", remove spaces. If unsure, return null.
- SIREN: first 9 digits of SIRET, or last 9 digits of TVA number (FR82XXXXXXXXX). Always extract even if SIRET uncertain.
- visualSummary: 1-2 phrases décrivant ce que couvre le devis, en français.
- materialQuality: évaluer selon les marques, noms de produits et spécifications mentionnés.
- assurances: chercher PARTOUT dans le document (en-tête, pied de page, CGV, corps du devis). Extraire CHAQUE mention d'assurance ou garantie (décennale, RC pro, responsabilité civile...). Même si assureur/police/validité sont absents, créer l'entrée avec type renseigné et autres champs null. Si aucune mention, retourner [].
- postes totalTtc: calculer si absent = totalHt * (1 + tauxTva/100)
- WorkTypes must be chosen strictly from: [${AVAILABLE_WORKTYPES.join(", ")}]
- Percentages must sum to 100
`;
}
