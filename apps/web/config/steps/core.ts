import type { StepConfig } from "@deviscope/shared";
import { devisSteps } from "./devis";
import { simulationSteps } from "./simulation";

export const coreSteps: Partial<Record<string, StepConfig>> = {
	START: {
		question: "👋 Bienvenue sur Deviscope",
		description: "Comment puis-je vous aider aujourd'hui ?",
		addToTitle: true,
		options: [
			{
				value: "HAS_DOCS",
				label: "🔍 Analyser mes Devis",
				description:
					"Vérifier les prix, la technique ou comparer plusieurs offres reçues.",
				tag: "analyse",
				iconName: "FileSearch",
				colorScheme: "emerald",
				nextStep: "DEVIS_COUNT",
			},
			{
				value: "SIMULATION",
				label: "📊 Simuler un Budget",
				description:
					"Estimer le coût d'un projet de travaux ou d'une réparation.",
				tag: "simulation",
				iconName: "Calculator",
				colorScheme: "blue",
				nextStep: "CHOIX_DOMAINE_SIMU",
			},
		],
	},

	FINAL_CONFIRM: {
		question:
			"Parfait, j'ai réuni toutes les informations nécessaires pour votre expertise. On lance l'analyse ?",
	},

	LOOP_WAITING: {
		question: `### ✅ Analyse terminée
    
Vous souhaitez affiner ce résultat ? Le chat reste ouvert pour :
* **Préciser** des surfaces ou matériaux (ex: *"C'est du parquet, pas du carrelage"*)
* **Ajouter** des photos ou des documents supplémentaires
* **Comparer** en envoyant un devis d'artisan

**Une fois vos modifications envoyées, cliquez sur le bouton ci-dessous pour mettre à jour l'expertise.**`,
		inputMode: "mixed",
		allowedFileTypes: "all",
	},
	...simulationSteps,
	...devisSteps,
};
