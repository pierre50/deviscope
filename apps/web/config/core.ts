import type { StepConfig, StepId } from "@deviscope/shared";

export const coreSteps: Partial<Record<StepId, StepConfig>> = {
	START: {
		question: "Bonjour ! Décrivez votre projet de travaux.",
		description:
			"Photos, plans, dimensions, matériaux — plus j'ai de détails, plus mon estimation sera juste.",
		inputMode: "mixed",
		allowedFileTypes: "all",
		actionLabel: "J'ai terminé",
		nextStep: "LOCATION_CHECK",
	},

	AFTER_ANALYSIS_HUB: {
		question:
			"Votre estimation est prête ! Déposez vos devis dans l'onglet **Devis** pour les comparer avec ce budget.",
		options: [
			{
				value: "SIMULATION",
				label: "Refaire l'estimation",
				description: "Relancer une estimation remplacera la précédente.",
				iconName: "Calculator",
				nextStep: "INFO_COLLECT",
			},
		],
	},

	ANALYZE_CONFIRM: {
		question:
			"Parfait, j'ai réuni toutes les informations nécessaires pour votre expertise. On lance l'analyse ?",
		actionStep: "START_ANALYZE",
		removeAfterUse: true,
		nextStep: "ANALYZE_DONE",
	},

	ANALYZE_DONE: {
		actionLabel: "Continuer le projet",
		isOptional: true,
		nextStep: "AFTER_ANALYSIS_HUB",
	},

	ANALYZE_ERROR: {
		question: "L'analyse a rencontré un problème. Vous pouvez réessayer.",
		actionStep: "START_ANALYZE",
		removeAfterUse: true,
		nextStep: "ANALYZE_DONE",
	},
};
