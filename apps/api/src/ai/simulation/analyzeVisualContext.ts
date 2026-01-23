import type {
	AIImageContent,
	AIMessage,
	ProjectCategory,
} from "@deviscope/shared";
import type OpenAI from "openai";

interface VisualAnalysisResult {
	technical_observations: {
		materials: string[];
		dimensions_estimated: {
			length?: string;
			width?: string;
			height?: string;
			surface?: string;
		};
		current_state: string;
		defects_visible: string[];
		access_constraints: string[];
	};
	environmental_context: {
		location_type: string;
		weather_exposure: string;
		accessibility: string;
	};
	not_visible_but_critical?: string[];
	confidence_visual: number;
}

export async function analyzeVisualContext(
	images: AIImageContent[],
	category: ProjectCategory,
	openai: OpenAI,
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
		health: `
🦷 ANALYSE VISUELLE SANTÉ :
- Type d'acte (prothèse, implant, soin)
- État dentaire visible
- Complexité apparente du cas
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
		other: `
🔧 ANALYSE VISUELLE GÉNÉRALE :
- Type d'objet/situation visible
- État général (neuf/usagé/endommagé/défectueux)
- Matériaux ou composants identifiables
- Dimensions approximatives si mesurables
- Signes d'usure, de défaillance ou de dysfonctionnement
- Environnement d'utilisation (intérieur/extérieur, domestique/professionnel)
- Contraintes d'accès ou de manipulation
- Éléments de marque, modèle ou référence visibles
- Complexité apparente de l'intervention requise
`,
	};

	const systemMessage: AIMessage = {
		role: "system",
		content: `Tu es un expert en analyse visuelle technique pour le secteur ${category}.

MISSION : Analyser les photos pour extraire UNIQUEMENT des données techniques observables.

${categoryGuidelines[category] || categoryGuidelines.other}

INTERDICTIONS :
- Ne chiffre RIEN (pas de prix)
- Ne propose RIEN (pas de solution)
- Ne conclus RIEN (pas de verdict)

OBLIGATIONS :
- Être factuel et descriptif
- Classer chaque observation : CERTAIN / PROBABLE / SUPPOSÉ
- Signaler ce qui n'est PAS visible mais important
- Estimer les dimensions avec marge d'erreur

FORMAT JSON STRICT :
{
  "technical_observations": {
    "materials": ["Béton", "Carrelage"],
    "dimensions_estimated": {
      "length": "3.5m ± 0.3m",
      "width": "2.2m ± 0.2m",
      "surface": "~7.7 m²"
    },
    "current_state": "État général moyen, fissures visibles angle nord-est",
    "defects_visible": [
      "Fissure 2mm sur 40cm",
      "Trace d'humidité sous fenêtre"
    ],
    "access_constraints": [
      "Accès nécessite échelle 4m",
      "Parking rue étroite (camion impossible)"
    ]
  },
  "environmental_context": {
    "location_type": "Extérieur, façade nord, 1er étage",
    "weather_exposure": "Exposé pluie + vent",
    "accessibility": "Difficile - échafaudage requis"
  },
  "not_visible_but_critical": [
    "Isolation intérieure",
    "État de la structure porteuse",
    "Réseaux électriques derrière le mur"
  ],
  "confidence_visual": 0.75
}
`,
	};

	const userMessage: AIMessage = {
		role: "user",
		content: [
			{
				type: "text",
				text: `Analyse ces photos et extrais toutes les informations techniques observables pour un projet de type "${category}".`,
			},
			...images,
		],
	};

	const messages: AIMessage[] = [systemMessage, userMessage];

	const response = await openai.chat.completions.create({
		model: "gpt-4o",
		messages: messages as any, // Casting nécessaire car OpenAI types peuvent différer légèrement
		response_format: { type: "json_object" },
		temperature: 0.1,
	});

	const content = response.choices[0]?.message?.content;
	if (!content) throw new Error("Analyse visuelle échouée");

	return JSON.parse(content);
}
