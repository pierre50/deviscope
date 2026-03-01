import type {
	AIImageContent,
	AIMessage,
	ProjectCategory,
} from "@deviscope/shared";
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

export async function analyzeProjectContext(
	images: AIImageContent[],
	category: ProjectCategory,
	openai: OpenAI,
	userDescription?: string,
): Promise<AnalyzeProjectResult> {
	const systemMessage: AIMessage = {
		role: "system",
		content: `Expert multimodal analyst for "${category}". 
Output: STRICT JSON only. Skip empty fields.
Priority: User TEXT > IMAGES.

RULES:
- Insufficient data? Return {"error":"INSUFFICIENT_INPUT","message":"..."}
- WorkTypes ONLY from: [${AVAILABLE_WORKTYPES.join(", ")}]
- Complexity: "simple" | "moyenne" | "complexe"
- Percentages: 0-100, Sum must be 100.
- Standing Detection:
    * LUXE: if 2+ clues (Haussmann, moldings, parquet Hongrie, cement tiles, marble, height > 2.7m, Geberit, prestige).
    * BAS: if explicit "low budget" or "entry-level".
    * STANDARD: default.
- isEmergency: true ONLY if user explicitly uses words like "urgent", "urgence", "dégât des eaux", "inondation", "plus d'eau", "ce soir", "nuit", "week-end", "immédiatement". NEVER infer emergency from context (e.g. a leak is NOT an emergency unless stated).

STRICT JSON STRUCTURE (Omit null/empty fields):
{
  "classification": {
    "intent": "REPARATION" | "PROJET",
    "activeWorkTypes": [{"workType": string, "confidence": number, "pourcentage": number}],
    "standing": "BAS" | "STANDARD" | "LUXE",
    "isEmergency": boolean,
    "estimatedSize": "PETIT" | "MOYEN | "GROS",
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
				text: `Analyze this "${category}" project. JSON output only.${userDescription ? `\nUSER DESCRIPTION: ${userDescription}` : ""}`,
			},
			...images,
		],
	};

	try {
		const response = await openai.chat.completions.create({
			model: images.length > 0 ? "gpt-4o" : "gpt-4o-mini",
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
