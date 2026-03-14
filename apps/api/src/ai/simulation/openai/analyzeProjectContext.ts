import type { AIImageContent, AIMessage } from "@deviscope/shared";
import type OpenAI from "openai";
import { AVAILABLE_WORKTYPES } from "../../helpers/getWorkTypes";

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

export async function analyzeProjectContext(
	images: AIImageContent[],
	openai: OpenAI,
	userDescription?: string,
): Promise<AnalyzeProjectResult> {
	const systemMessage: AIMessage = {
		role: "system",
		content: `Tu es un expert analyste spécialisé dans l'analyse de projets de rénovation et construction.
Sortie : JSON STRICT uniquement. Omettre les champs vides.
Priorité : TEXTE utilisateur > IMAGES.

RÈGLES :
- Données insuffisantes ? Retourner {"error":"INSUFFICIENT_INPUT","message":"..."}
- WorkTypes UNIQUEMENT parmi : [${AVAILABLE_WORKTYPES.join(", ")}]
- Complexity : "simple" | "moyenne" | "complexe"
- Pourcentages : 0-100, la somme doit être égale à 100.
- Détection de la gamme :
    * LUXE : si 2+ indices (Haussmann, moulures, parquet point de Hongrie, carreaux de ciment, marbre, hauteur > 2,7m, Geberit, prestige).
    * BAS : si "petit budget" ou "entrée de gamme" explicitement mentionné.
    * STANDARD : par défaut.
- isEmergency : true UNIQUEMENT si l'utilisateur emploie explicitement des mots comme "urgent", "urgence", "dégât des eaux", "inondation", "plus d'eau", "ce soir", "nuit", "week-end", "immédiatement". Ne jamais déduire une urgence depuis le contexte (ex : une fuite n'est PAS une urgence sauf si explicitement indiqué).

STRUCTURE JSON STRICTE (omettre les champs null/vides) :
{
  "classification": {
    "intent": "REPARATION" | "PROJET",
    "activeWorkTypes": [{"workType": string, "confidence": number, "pourcentage": number}],
    "standing": "BAS" | "STANDARD" | "LUXE",
    "isEmergency": boolean,
    "estimatedSize": "PETIT" | "MOYEN" | "GROS",
    "confidence": number,
    "commentaire": string
  },
  "technicalObservations": {
    "materials": [],
    "dimensionsEstimated": {"length": string, "width": string, "height": string, "surface": string, "volume": string},
    "currentState": string,
    "defectsVisible": [],
    "accessConstraints": [],
    "workComplexity": "simple" | "moyenne" | "complexe"
  },
  "notVisibleButCritical": [],
  "estimatedWorkDuration": string,
  "confidenceVisual": number
}`,
	};

	const userMessage: AIMessage = {
		role: "user",
		content: [
			{
				type: "text",
				text: `Analyse ce projet. JSON uniquement.${userDescription ? `\nDESCRIPTION UTILISATEUR : ${userDescription}` : ""}`,
			},
			...images,
		],
	};

	return withRetry(async () => {
		const response = await openai.chat.completions.create({
			model: images.length > 0 ? "gpt-4o" : "gpt-4o-mini",
			messages: [systemMessage, userMessage],
			response_format: { type: "json_object" },
			temperature: 0.25,
			max_tokens: 1000,
		});

		const message = response.choices[0]?.message;

		if (message?.refusal) {
			console.warn("OpenAI refusal:", message.refusal);
			throw new Error("OPENAI_REFUSAL");
		}

		const content = message?.content;
		if (!content) throw new Error("Réponse vide de l'IA");

		let result: Record<string, unknown>;
		try {
			result = JSON.parse(content) as Record<string, unknown>;
		} catch {
			throw new Error("JSON invalide retourné par l'IA");
		}

		if (result.error === "INSUFFICIENT_INPUT") {
			return {
				userError:
					"Je n'ai pas assez d'informations pour analyser ce projet. Pouvez-vous décrire les travaux souhaités ou ajouter des photos ?",
			};
		}

		if (!result.classification || !result.technicalObservations) {
			throw new Error(
				"Format JSON invalide : classification ou technicalObservations manquant",
			);
		}

		return result as AnalyzeProjectResult;
	}).catch((error: unknown) => {
		const msg = error instanceof Error ? error.message : "erreur inconnue";

		if (msg === "OPENAI_REFUSAL") {
			return {
				userError:
					"L'analyse de votre image n'a pas pu aboutir. Essayez avec une photo plus nette ou décrivez simplement vos travaux en texte.",
			};
		}

		console.error("❌ Erreur analyse visuelle:", error);
		throw new Error(`Analyse visuelle impossible : ${msg}`);
	});
}
