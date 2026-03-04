import type { AIContext, AIMessage, QuoteAnalysis } from "@deviscope/shared";
import type OpenAI from "openai";
import { BUILDING_CONTROLS } from "../../helpers/categoryControls";
import { AVAILABLE_WORKTYPES } from "../../helpers/getWorkTypes";

async function withRetry<T>(fn: () => Promise<T>, retries = 2): Promise<T> {
	for (let i = 0; i <= retries; i++) {
		try {
			return await fn();
		} catch (error) {
			if (i === retries) throw error;
			console.warn(`OpenAI retry ${i + 1}/${retries}...`);
			await new Promise((r) => setTimeout(r, 1000 * (i + 1)));
		}
	}
	throw new Error("Unreachable");
}

export async function extractAndAnalyzeQuote(
	context: AIContext,
	openai: OpenAI,
) {
	const images = (context.files || [])
		.filter((file) => file.type === "image_url")
		.map((file) => ({
			type: "image_url" as const,
			image_url: {
				url: `data:${file.mimeType};base64,${file.value}`,
				detail: "high" as const,
			},
		}));

	if (!context.files?.length) {
		return { userError: "Fichier requis pour une analyse de devis" };
	}

	const messages: AIMessage[] = [
		{
			role: "system",
			content: buildExpertSystemPrompt(context.postalCode),
		},
		{
			role: "user",
			content: [
				{
					type: "text",
					text: "Extrait les données structurées. JSON uniquement.",
				},
				...images,
			],
		},
	];

	return withRetry(async () => {
		const res = await openai.chat.completions.create({
			model: "gpt-4o",
			messages,
			response_format: { type: "json_object" },
			temperature: 0.1,
			max_tokens: 2500,
		});

		const message = res.choices[0]?.message;

		if (message?.refusal) {
			console.warn("OpenAI refusal (quote):", message.refusal);
			throw new Error("OPENAI_REFUSAL");
		}

		const content = message?.content;
		if (!content) throw new Error("No content returned from OpenAI");

		let result: any;
		try {
			result = JSON.parse(content);
		} catch {
			throw new Error("Invalid JSON returned by OpenAI");
		}

		if (result.error === "DONNEES_INSUFFISANTES") {
			return { userError: result.message };
		}

		// Normalisation SIRET
		if (result.extraction?.siret) {
			result.extraction.siret = result.extraction.siret.replace(/\D/g, "");
			if (result.extraction.siret.length !== 14) {
				result.extraction.siret = null;
			}
		}

		// Normalisation SIREN
		if (result.extraction?.siren) {
			result.extraction.siren = result.extraction.siren.replace(/\D/g, "");
			if (result.extraction.siren.length !== 9) {
				result.extraction.siren = null;
			}
		}

		// Calcul totalTtc par poste si absent
		if (result.extraction?.postes) {
			const tauxTva = result.extraction.tauxTva ?? 0;
			result.extraction.postes = result.extraction.postes.map(
				(p: QuoteAnalysis.Poste) => ({
					...p,
					totalTtc:
						p.totalTtc && p.totalTtc !== 0
							? p.totalTtc
							: p.totalHt != null
								? Math.round(p.totalHt * (1 + tauxTva / 100) * 100) / 100
								: null,
				}),
			);
		}

		// Détection des contrôles catégorie
		const detected = extractCategoryControls(
			result.extraction,
			result.legalAudit,
		);

		result.categoryControls = {
			detected,
			missing: findMissingControls(BUILDING_CONTROLS, detected),
		};

		return result;
	}).catch((error: unknown) => {
		const msg = error instanceof Error ? error.message : "erreur inconnue";

		if (msg === "OPENAI_REFUSAL") {
			return {
				userError:
					"L'analyse de votre devis n'a pas pu aboutir. Vérifiez que le fichier est lisible et réessayez.",
			};
		}

		console.error("❌ Erreur analyse devis:", error);
		throw new Error(`Analyse devis impossible : ${msg}`);
	});
}

function extractCategoryControls(
	extraction: any,
	legalAudit: any,
): Record<string, boolean> {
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

export function buildExpertSystemPrompt(postalCode?: string): string {
	return `Tu es un expert en analyse de devis de construction français.
	
${postalCode ? ` - ${postalCode}` : ""}

Si le document n'est pas un devis valide :
{"error":"DONNEES_INSUFFISANTES","message":"Un devis valide est requis."}

Retourne un JSON strict :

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

Règles :
- Les valeurs d'énumération restent telles quelles (REPARATION, PROJET, LUXE, STANDARD, BAS, simple, moyenne, complexe, HAUTE, CORRECTE, BASSE, NON_PRECISÉE)
- JSON uniquement, aucune explication
- Champs manquants = null
- Valeurs numériques uniquement (pas d'unités dans les nombres)
- SIRET : 14 chiffres après le mot-clé "Siret" ou "SIRET", supprimer les espaces. En cas de doute, retourner null.
- SIREN : 9 premiers chiffres du SIRET, ou 9 derniers chiffres du numéro de TVA (FR82XXXXXXXXX). Toujours extraire même si SIRET incertain.
- visualSummary : 1-2 phrases décrivant ce que couvre le devis.
- materialQuality : évaluer selon les marques, noms de produits et spécifications mentionnés.
- assurances : chercher PARTOUT dans le document (en-tête, pied de page, CGV, corps du devis). Extraire CHAQUE mention d'assurance ou garantie (décennale, RC pro, responsabilité civile...). Même si assureur/police/validité sont absents, créer l'entrée avec type renseigné et autres champs null. Si aucune mention, retourner [].
- postes totalTtc : calculer si absent = totalHt * (1 + tauxTva/100)
- Les workTypes doivent être choisis strictement parmi : [${AVAILABLE_WORKTYPES.join(", ")}]
- La somme des pourcentages doit être égale à 100
`;
}
