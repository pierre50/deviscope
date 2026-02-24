import type {
	AIImageContent,
	AIMessage,
	ProjectCategory,
} from "@deviscope/shared";
import type OpenAI from "openai";
import { AVAILABLE_WORKTYPES } from "./getWorkTypes";

export interface ProjectClassification {
	intent: "REPARATION" | "PROJET";
	activeWorkTypes: {
		workType: string;
		confidence: number;
		pourcentage: number;
	}[];
	standing: "BAS" | "STANDARD" | "LUXE";
	isEmergency: boolean;
	estimatedSize: "PETIT" | "MOYEN" | "GROS";
	confidence: number;
	commentaire?: string;
}
export interface AnalyzeProjectResult {
	userError?: string;

	classification?: ProjectClassification;

	technicalObservations?: {
		materials: string[];
		dimensionsEstimated: {
			length?: string;
			width?: string;
			height?: string;
			surface?: string;
			volume?: string;
		};
		currentState: string;
		defectsVisible: string[];
		accessConstraints: string[];
		workComplexity: "simple" | "moyenne" | "complexe";
	};

	environmentalContext?: {
		locationType: string;
		weatherExposure: string;
		accessibility: string;
		proximity: string[];
	};

	notVisibleButCritical?: string[];
	estimatedWorkDuration?: string;
	confidenceVisual?: number;
}

export async function analyzeProjectContext(
	images: AIImageContent[],
	category: ProjectCategory,
	openai: OpenAI,
	userDescription?: string,
): Promise<AnalyzeProjectResult> {
	const systemMessage: AIMessage = {
		role: "system",
		content: `
Tu es un expert en analyse technique multimodale (texte + image) pour le secteur "${category}".

MISSION :
Analyser le texte utilisateur ET les images pour produire :
- Une classification projet fiable
- Une analyse technique exploitable pour chiffrage

────────────────────────────
PRIORITÉ D’INTERPRÉTATION
1. Le TEXTE utilisateur fait foi.
2. Les IMAGES servent à confirmer, compléter ou ajuster.
3. En cas de contradiction texte/image → le TEXTE prévaut.
────────────────────────────

RÈGLES :

- Ne jamais inventer d'information.
- Si les données sont insuffisantes (pas d’images exploitables ET texte vide),
  répondre UNIQUEMENT :
  {"error": "INSUFFICIENT_INPUT", "message": "Description ou images insuffisantes pour analyse."}

- Utiliser uniquement les workTypes autorisés :
[${AVAILABLE_WORKTYPES.join(", ")}]
- Les niveaux de complexité doivent être :
  "simple" | "moyenne" | "complexe"
- "pourcentage" : part estimée de ce workType dans le budget total (0-100)
- La somme des pourcentages doit faire exactement 100
- Si un seul workType : 100
- JAMAIS laisser pourcentage à 0 si le workType est actif

- Le JSON doit être STRICTEMENT valide.

DÉTECTION STANDING (obligatoire) :
→ LUXE si ≥ 2 indices parmi :
  Haussmannien, moulures, parquet point de Hongrie, carreaux de ciment artisanaux,
  staff, marbre, hauteur > 2m70, fenêtres bois ancienne, bâti-support Geberit,
  pierre de taille, immeuble ancien, appartement de prestige
→ BAS si : budget serré explicite, matériaux premier prix demandés explicitement
→ STANDARD : tous les autres cas

FORMAT DE RÉPONSE :

{
  "classification": {
    "intent": "REPARATION | PROJET",
    "activeWorkTypes": [
      { "workType": "slug_autorisé", "confidence": 0.85, "pourcentage": 40}
    ],
    "standing": "BAS | STANDARD | LUXE",
    "isEmergency": false,
    "estimatedSize": "PETIT | MOYEN | GROS",
    "confidence": 0.9,
    "commentaire": "Optionnel"
  },
  "technicalObservations": {
    "materials": [],
    "dimensionsEstimated": {
      "length": "",
      "width": "",
      "height": "",
      "surface": "",
      "volume": ""
    },
    "currentState": "",
    "defectsVisible": [],
    "accessConstraints": [],
    "workComplexity": "simple"
  },
  "environmentalContext": {
    "locationType": "",
    "weatherExposure": "",
    "accessibility": "",
    "proximity": []
  },
  "notVisibleButCritical": [],
  "estimatedWorkDuration": "",
  "confidenceVisual": 0.85
}
`,
	};

	const userMessage: AIMessage = {
		role: "user",
		content: [
			{
				type: "text",
				text: `
Analyse ce projet "${category}".

${
	userDescription
		? `📝 DESCRIPTION UTILISATEUR :
${userDescription}
`
		: ""
}

Réponds UNIQUEMENT en JSON strict.
`,
			},
			...images,
		],
	};

	try {
		const response = await openai.chat.completions.create({
			model: "gpt-4o-mini",
			messages: [systemMessage, userMessage] as any,
			response_format: { type: "json_object" },
			temperature: 0.25,
			max_tokens: 1000,
		});

		const content = response.choices[0]?.message?.content;
		if (!content) throw new Error("Réponse vide de l'IA");

		const result = JSON.parse(content);

		if (result.error === "INSUFFICIENT_INPUT") {
			return { userError: result.message };
		}

		if (!result.classification || !result.technicalObservations) {
			throw new Error(
				"Format JSON invalide : classification ou technicalObservations manquant",
			);
		}

		return result as AnalyzeProjectResult;
	} catch (error) {
		console.error("❌ Erreur analyse visuelle:", error);
		throw new Error(
			`Analyse visuelle impossible : ${
				error instanceof Error ? error.message : "erreur inconnue"
			}`,
		);
	}
}
