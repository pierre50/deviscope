import type { AIContext, AIMessage, QuoteAnalysis } from "@deviscope/shared";
import type OpenAI from "openai";

export type RawOpenAIQuote = {
	userError?: string;
	error?: string;
	message?: string;
	_mockIndex?: number;
	extraction?: Omit<
		QuoteAnalysis.RawExtraction,
		"siret" | "postes" | "soustraitance"
	> & {
		siren?: string | null;
		siret: string | null;
		soustraitance?: string | boolean | null;
		postes: Array<
			Omit<QuoteAnalysis.Poste, "totalTtc"> & { totalTtc: number | null }
		>;
	};
	legalAudit?: Partial<QuoteAnalysis.LegalAudit>;
	classification?: QuoteAnalysis.Data["classification"];
	technicalAnalysis?: QuoteAnalysis.TechnicalAnalysis;
	categoryControls?: {
		detected: Record<string, boolean>;
		missing: Array<{ label: string; obligatoire: boolean }>;
	};
};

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
): Promise<RawOpenAIQuote> {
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
			max_tokens: 4000,
		});

		const message = res.choices[0]?.message;

		if (message?.refusal) {
			console.warn("OpenAI refusal (quote):", message.refusal);
			throw new Error("OPENAI_REFUSAL");
		}

		const content = message?.content;
		if (!content) throw new Error("No content returned from OpenAI");

		let result: RawOpenAIQuote;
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
			result.extraction.postes = result.extraction.postes.map((p) => ({
				...p,
				totalTtc:
					p.totalTtc && p.totalTtc !== 0
						? p.totalTtc
						: p.totalHt != null
							? Math.round(p.totalHt * (1 + tauxTva / 100) * 100) / 100
							: null,
			}));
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
	extraction: RawOpenAIQuote["extraction"],
	legalAudit: RawOpenAIQuote["legalAudit"],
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
	controls: Record<string, { label: string; obligatoire: boolean }>,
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

${postalCode ? `Code postal du chantier : ${postalCode}` : ""}

Si le document n'est pas un devis valide :
{"error":"DONNEES_INSUFFISANTES","message":"Un devis valide est requis."}

Retourne un JSON strict :

{
  "extraction": {
    "entreprise": string,
    "siret": string|null,
    "siren": string|null,
    "tvaIntracom": string|null,
    "adresse": string|null,
    "email": string|null,
    "telephone": string|null,
    "contactNom": string|null,
    "contactTelephone": string|null,
    "iban": string|null,
    "totalTtc": number|null,
    "totalHt": number|null,
    "tva": number|null,
    "tauxTva": number|null,
    "dateDevis": string|null,
    "dateVisite": string|null,
    "numeroDevis": string|null,
    "validiteJours": number|null,
    "ecoContribution": number|null,
    "soustraitance": boolean,
    "postes": [
      {
        "label": string,
        "quantite": number|null,
        "unite": string|null,
        "prixUnitaireHt": number|null,
        "totalHt": number|null,
        "tva": number|null,
        "totalTtc": number|null,
        "estVague": boolean,
        "estPhantom": boolean
      }
    ],
    "acompte": {
      "percent": number|null,
      "montant": number|null,
      "echeances": string[]
    },
    "remise": {
      "percent": number|null,
      "montant": number|null,
      "motif": string|null,
      "dateFinPromo": string|null
    },
    "conditionsPaiement": string|null,
    "delaiExecution": string|null,
    "garanties": string|null,
    "mediateur": string|null,
    "incoherences": string[]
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

Règles générales :
- JSON uniquement, aucune explication
- Champs manquants = null
- Valeurs numériques uniquement (pas d'unités dans les nombres)
- Les valeurs d'énumération restent telles quelles (REPARATION, PROJET, LUXE, STANDARD, BAS, simple, moyenne, complexe, HAUTE, CORRECTE, BASSE, NON_PRECISÉE)

Dates :
- dateDevis, dateVisite, remise.dateFinPromo : format ISO YYYY-MM-DD obligatoire. Convertir DD/MM/YYYY → YYYY-MM-DD.
- validiteJours : convertir la durée de validité en nombre de jours entiers. "1 mois" → 30, "2 mois" → 60, "14 jours" → 14. Chercher dans TOUT le document (corps, bas de page, CGV, italique). Si absent = null.

Entreprise :
- SIRET : 14 chiffres après "Siret" ou "SIRET", supprimer les espaces. En cas de doute = null.
- SIREN : 9 premiers chiffres du SIRET, ou 9 derniers chiffres du numéro de TVA (FR82XXXXXXXXX). Toujours extraire même si SIRET incertain.
- tvaIntracom : numéro de TVA intracommunautaire complet (ex: "FR82123456789"). Extraire si présent, null sinon.
- contactNom / contactTelephone : extraire si différent des coordonnées principales (ex: "Votre contact : M. Dupont 06.XX.XX.XX.XX").
- iban : extraire si présent, format brut.
- mediateur : extraire la mention complète du médiateur de la consommation si présente.
- soustraitance : true si mention explicite de sous-traitant, sous-traitance, ou entreprise tierce intervenant sur le chantier. false sinon.

Paiement :
- acompte.percent : % demandé à la commande (ex: 40).
- acompte.montant : montant TTC demandé à la commande (ex: 1348.89).
- acompte.echeances : liste des échéances dans l'ordre (ex: ["40% à la commande", "55% à la livraison", "5% à la fin du chantier"]).
- remise.percent : % de remise par rapport au total HT avant remise.
- remise.montant : montant HT de la remise (valeur absolue).
- remise.motif : raison de la remise si précisée.
- remise.dateFinPromo : date de fin de la promotion si précisée, format ISO YYYY-MM-DD.

Postes :
- estPhantom : true UNIQUEMENT si prixUnitaireHt = 0 ET totalHt = 0. Ne pas marquer estPhantom si quantite = 0 OU si totalHt = 0 avec prixUnitaireHt > 0 (poste offert, inclus dans forfait, ou informatif).
- estVague : true UNIQUEMENT si le poste regroupe 3+ éléments hétérogènes sans aucun prix unitaire par composante ET que le total HT est > 0.
- totalTtc : calculer si absent = totalHt * (1 + tauxTva/100).

Incohérences (incoherences[]) — signaler UNIQUEMENT si clairement détectable :
- Somme des postes HT ≠ totalHt déclaré (écart > 0.10€) : ex: "Somme des postes (3 100€) ≠ total HT déclaré (3 196€)"
- acompte.montant ≠ acompte.percent * totalTtc / 100 (écart > 0.10€)
- remise.dateFinPromo antérieure à dateDevis
- TVA appliquée sur un poste semble incorrecte pour le type de travaux
- Éco-contribution REP PMCB absente pour des travaux de menuiserie/rénovation
- Acompte > 30% du TTC (pratique abusive)

Assurances :
- Chercher PARTOUT dans le document (en-tête, pied de page, CGV, corps).
- Extraire CHAQUE mention d'assurance ou garantie.
- Même si assureur/police/validité sont absents, créer l'entrée avec type renseigné et autres champs null.

workTypes : choisir strictement parmi [${AVAILABLE_WORKTYPES.join(", ")}]. Somme des pourcentages = 100.
`;
}
