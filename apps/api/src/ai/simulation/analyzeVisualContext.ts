import type {
	AIImageContent,
	AIMessage,
	ProjectCategory,
} from "@deviscope/shared";
import type OpenAI from "openai";
import { categoryGuidelines } from "./categoryGuidelines";

interface VisualAnalysisResult {
	userError: string;
	technicalObservations?: {
		workTypes?: string[];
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

export async function analyzeVisualContext(
	images: AIImageContent[],
	category: ProjectCategory,
	openai: OpenAI,
	userDescription?: string,
): Promise<VisualAnalysisResult> {
	const systemMessage: AIMessage = {
		role: "system",
		content: `Tu es un expert en analyse visuelle technique pour le secteur "${category}".

MISSION : Extraire TOUTES les données techniques observables pour faciliter un chiffrage précis.

${categoryGuidelines[category]}

MÉTHODOLOGIE D'ANALYSE :
1. 📏 DIMENSIONS : Utilise les indices visuels (carrelage, portes, prises) pour estimer
2. 🔍 DÉTAILS : Note chaque défaut, contrainte, particularité
3. 🎯 COMPLEXITÉ : Évalue honnêtement la difficulté des travaux
4. ⚠️ LIMITES : Signale ce qui n'est PAS visible mais critique

🚨 VALIDATION PRÉALABLE OBLIGATOIRE :
Avant toute analyse, évalue si les inputs sont suffisants.
- Si la description est vide, absurde ou trop courte (< 5 mots utiles) ET qu'il n'y a pas d'images : réponds UNIQUEMENT {"error": "INSUFFICIENT_INPUT", "message": "Description insuffisante pour générer une estimation fiable."}
- Si les images sont inexploitables (trop floues, hors-sujet) ET la description inutile : même réponse d'erreur.
- Ne génère JAMAIS d'analyse fictive ou basée sur les exemples du prompt.

RÈGLES STRICTES :
✅ Sois précis : "Fissure 2mm sur 40cm" > "Quelques fissures"
✅ Donne des fourchettes : "3.5m ± 0.3m" > "Environ 3-4m"
✅ Note les indices d'échelle : "~15 carreaux de 30×30cm = 4.5m linéaire"
✅ Évalue la complexité (simple/moyenne/complexe) pour ajuster les tarifs
❌ Ne spécule PAS sur ce qui n'est pas visible
❌ Ne propose PAS de chiffrage (ce n'est pas ton rôle)

FORMAT JSON STRICT (respecte le camelCase) :
{
  "technicalObservations": {
  	"workTypes": ["amenagement_interieur", "isolation"]
    "materials": ["Carrelage grès cérame", "Faïence blanche"],
    "dimensionsEstimated": {
      "length": "3.8m ± 0.2m (13 carreaux de 30cm)",
      "width": "3.2m ± 0.2m (11 carreaux de 30cm)",
      "height": "2.5m (porte standard)",
      "surface": "~12 m² (sol + murs ~25 m²)",
      "volume": "~30 m³"
    },
    "currentState": "État général correct mais vétuste (15+ ans). Joints noircis, éclat sur faïence coin douche.",
    "defectsVisible": [
      "Joints silicone moisis angle douche",
      "Éclat faïence 5×5cm près robinetterie",
      "Carrelage sol : 2 fissures fines (<1mm) sans décollement"
    ],
    "accessConstraints": [
      "Accès facile plain-pied",
      "Protection baignoire nécessaire",
      "Évacuation déchets : escalier 1 étage"
    ],
    "workComplexity": "moyenne"
  },
  "environmentalContext": {
    "locationType": "Salle de bain appartement, 1er étage",
    "weatherExposure": "Intérieur, humidité forte (salle d'eau)",
    "accessibility": "Bon accès, porte 80cm, pas de monte-charge",
    "proximity": ["Mitoyenneté mur gauche", "Cloison placo mur fond"]
  },
  "notVisibleButCritical": [
    "État chape sous carrelage",
    "Conformité électrique (prises proches eau ?)",
    "Étanchéité derrière faïence",
    "État tuyauteries cuivre/PER"
  ],
  "estimatedWorkDuration": "4-5 jours (1 pers. qualifiée)",
  "confidenceVisual": 0.80
}

CONTEXTE UTILISATEUR : "${userDescription || "Non fourni"}"
→ Utilise cette description pour contextualiser ton analyse (mais reste objectif).
`,
	};

	const userMessage: AIMessage = {
		role: "user",
		content: [
			{
				type: "text",
				text: `Analyse ces ${images.length} photo(s) pour un projet "${category}".

${userDescription ? `📝 DESCRIPTION UTILISATEUR :\n${userDescription}\n` : ""}

CONSIGNES :
1. Examine chaque photo méthodiquement
2. Relève TOUS les indices techniques visibles
3. Estime les dimensions avec les indices d'échelle
4. Évalue la complexité des travaux
5. Liste ce qui est CRITIQUE mais NON visible

Réponds UNIQUEMENT en JSON au format imposé.`,
			},
			...images,
		],
	};

	const messages: AIMessage[] = [systemMessage, userMessage];

	try {
		const response = await openai.chat.completions.create({
			model: "gpt-4o",
			messages: messages as any,
			response_format: { type: "json_object" },
			temperature: 0.1,
			max_tokens: 2000,
		});

		const content = response.choices[0]?.message?.content;
		if (!content) {
			throw new Error("Analyse visuelle échouée : réponse vide");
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

		if (!result.technicalObservations || !result.environmentalContext) {
			throw new Error("Analyse visuelle : format JSON invalide");
		}

		return result;
	} catch (error) {
		console.error("❌ Erreur analyse visuelle:", error);
		throw new Error(
			`Analyse visuelle impossible : ${error instanceof Error ? error.message : "erreur inconnue"}`,
		);
	}
}
