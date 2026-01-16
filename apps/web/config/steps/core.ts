import type { StepConfig } from "@/types/steps";

export const coreSteps: Partial<Record<string, StepConfig>> = {
	START: {
		question: "Quel type de projet souhaitez-vous analyser ?",
		options: [
			{ label: "🏠 Travaux", value: "TRAVAUX", nextStep: "TRAVAUX_START" },
			{ label: "🏢 Projet Achat Immo", value: "IMMO", nextStep: "IMMO" },
			{ label: "📄 Analyse Devis", value: "DEVIS", nextStep: "DEVIS" },
			{ label: "🚗 Auto", value: "AUTO", nextStep: "AUTO_MODELE" },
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
};
