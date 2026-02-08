import type {
	AIImageContent,
	AIMessage,
	ProjectCategory,
} from "@deviscope/shared";
import type OpenAI from "openai";

interface VisualAnalysisResult {
	technicalObservations: {
		materials: string[];
		dimensionsEstimated: {
			length?: string;
			width?: string;
			height?: string;
			surface?: string;
		};
		currentState: string;
		defectsVisible: string[];
		accessConstraints: string[];
	};
	environmentalContext: {
		locationType: string;
		weatherExposure: string;
		accessibility: string;
	};
	notVisibleButCritical?: string[];
	confidenceVisual: number;
}

export async function analyzeVisualContext(
	images: AIImageContent[],
	category: ProjectCategory,
	openai: OpenAI,
	userDescription?: string,
): Promise<VisualAnalysisResult> {
	const categoryGuidelines: Record<ProjectCategory, string> = {
		building: `
🏗️ ANALYSE VISUELLE BÂTIMENT :
- Type de construction (neuf/rénovation/extension)
- Matériaux dominants (béton, brique, bois, métal)
- État apparent (fissures, humidité, déformation)
- Mode de pose visible (scellé, vissé, collé)
- Dimensions estimées (hauteur, largeur, longueur)
- Contraintes d'accès (étage, échafaudage nécessaire)
- Mitoyenneté visible
`,
		auto: `
🚗 ANALYSE VISUELLE AUTO/MOTO :
- Marque/modèle si identifiable
- État carrosserie (rayures, bosses, rouille)
- Éléments endommagés (pare-choc, optique, jante)
- Gravité des dégâts (superficiel/structurel)
- Pièces visibles à remplacer
`,
		garden: `
🌳 ANALYSE VISUELLE JARDIN :
- Surface estimée (m²)
- Type de terrain (plat, pente, rocailleux)
- Végétation existante
- Accès véhicule possible ?
- Évacuation déchets verts
`,
		it: `
💻 ANALYSE VISUELLE IT :
- Type de matériel (PC, serveur, réseau)
- État visible (ancien/récent)
- Nombre d'équipements
- Configuration visible
`,
	};

	const systemMessage: AIMessage = {
		role: "system",
		content: `Tu es un expert en analyse visuelle technique pour le secteur ${category}.

MISSION : Analyser les photos pour extraire UNIQUEMENT des données techniques observables.
CONTEXTE UTILISATEUR : "${userDescription || "Non fourni"}"

${categoryGuidelines[category]}

INSTRUCTIONS CRITIQUES :
- Utilise la description utilisateur pour CONTEXTUALISER l'analyse
- Respecte strictement le format CamelCase pour les clés JSON.

FORMAT JSON STRICT :
{
  "technicalObservations": {
    "materials": ["Béton", "Carrelage"],
    "dimensionsEstimated": {
      "length": "3.5m ± 0.3m",
      "width": "2.2m ± 0.2m",
      "height": "2.5m ± 0.2m",
      "surface": "~7.7 m²"
    },
    "currentState": "État général moyen, fissures visibles",
    "defectsVisible": [
      "Fissure 2mm sur 40cm"
    ],
    "accessConstraints": [
      "Accès nécessite échelle 4m"
    ]
  },
  "environmentalContext": {
    "locationType": "Intérieur - Garage",
    "weatherExposure": "Non exposé",
    "accessibility": "Facile"
  },
  "notVisibleButCritical": [
    "Isolation derrière le mur"
  ],
  "confidenceVisual": 0.85
}
`,
	};

	const userMessage: AIMessage = {
		role: "user",
		content: [
			{
				type: "text",
				text: `Analyse ces photos pour un projet de type "${category}".
${userDescription ? `\n📝 DESCRIPTION UTILISATEUR:\n${userDescription}\n\nUtilise cette description pour contextualiser ton analyse.` : ""}

Extrais toutes les informations techniques observables au format JSON demandé.`,
			},
			...images,
		],
	};

	const messages: AIMessage[] = [systemMessage, userMessage];

	const response = await openai.chat.completions.create({
		model: "gpt-4o-mini",
		messages: messages as any,
		response_format: { type: "json_object" },
		temperature: 0.1,
	});

	const content = response.choices[0]?.message?.content;
	if (!content) throw new Error("Analyse visuelle échouée");

	return JSON.parse(content);
}
