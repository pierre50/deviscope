import type { OpenAI } from "openai";

export type WorkTypeClassification = {
	workType: string;
	pourcentage: number;
};

export type ProjectClassificationResult = {
	intent: "REPARATION" | "PROJET";
	activeWorkTypes: WorkTypeClassification[];
	standing: "BAS" | "STANDARD" | "LUXE"; // Pour choisir la fourchette de prix
	isEmergency: boolean; // Pour majorer les frais si besoin
	estimatedSize: "PETIT" | "MOYEN" | "GROS"; // Aide à calibrer la logistique
	confidence: number;
	commentaire?: string;
};

/**
 * Appel léger pour classifier le projet avant le gros prompt
 */
export async function classifyProjectIntent(
	userDescription: string,
	availableWorkTypes: string[],
	openai: OpenAI,
): Promise<ProjectClassificationResult> {
	const prompt = `
Analyse la demande BTP suivante : "${userDescription}"

1️⃣ CLASSIFICATION :
- intent : 'REPARATION' (élément seul, dépannage) ou 'PROJET' (rénovation, création).
- standing : 'LUXE' (Haussmannien, matériaux nobles), 'BAS' (entrée de gamme, locatif), sinon 'STANDARD'.
- is_emergency : true si fuite, vitre cassée, panne totale élec/chauffage.

2️⃣ TECHNIQUE :
- activeWorkTypes : Choisis parmi [${availableWorkTypes.join(", ")}].
- estimated_size : 'PETIT' (objet seul), 'MOYEN' (une pièce), 'GROS' (maison entière).

Format JSON strict :
{
  "intent": "REPARATION" | "PROJET",
  "standing": "STANDARD" | "LUXE" | "BAS",
  "isEmergency": boolean,
  "activeWorkTypes": [{ "workType": "slug", "pourcentage": 100 }],
  "estimatedSize": "PETIT" | "MOYEN" | "GROS",
  "confidence": 0.9
}
`;

	const response = await openai.chat.completions.create({
		model: "gpt-4o-mini",
		messages: [
			{
				role: "system",
				content:
					"Tu es un expert en triage de chantiers BTP. Sois concis et logique.",
			},
			{ role: "user", content: prompt },
		],
		response_format: { type: "json_object" },
		temperature: 0,
		max_tokens: 300,
	});

	try {
		const jsonText = response.choices?.[0]?.message?.content || "{}";
		return JSON.parse(jsonText) as ProjectClassificationResult;
	} catch {
		return {
			intent: "PROJET",
			activeWorkTypes: [],
			confidence: 0,
			commentaire: "Parsing failed",
			isEmergency: false,
			standing: "STANDARD",
			estimatedSize: "MOYEN",
		};
	}
}
