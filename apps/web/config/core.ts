import type { StepConfig, StepId } from "@deviscope/shared";

export const coreSteps: Partial<Record<StepId, StepConfig>> = {
	START: {
		question: "Par où on commence ?",
		options: [
			{
				value: "QUOTE_ANALYZE",
				label: "Analyser des devis",
				description:
					"Analysez un devis existant : vérification des prix, des oublis et de la fiabilité de l'artisan.",
				iconName: "FileSearch",
				colorScheme: "emerald",
				nextStep: "QUOTE_COLLECT",
				tag: "Devis",
			},
			{
				value: "SIMULATION",
				label: "Faire une estimation",
				description:
					"Obtenez une estimation IA de vos travaux à partir de photos ou d'une description.",
				iconName: "Calculator",
				colorScheme: "blue",
				tag: "Estimation",
				nextStep: "INFO_COLLECT",
			},
		],
	},

	AFTER_ANALYSIS_HUB: {
		question: "Et maintenant ?",
		options: [
			{
				value: "SIMULATION",
				label: "Faire une estimation",
				description:
					"Obtenez une estimation IA de vos travaux à partir de photos ou d'une description.",
				iconName: "Calculator",
				nextStep: "INFO_COLLECT",
				condition: "HAS_NOT_SIMULATION",
			},
			{
				value: "SIMULATION",
				label: "Refaire mon estimation",
				description: "Relancer une estimation remplacera la précédente.",
				iconName: "Calculator",
				nextStep: "INFO_COLLECT",
				condition: "HAS_SIMULATION",
			},
			{
				value: "QUOTE_ANALYZE",
				label: "Analyser un devis",
				description:
					"Je vérifie la conformité légale, les tarifs et les prestations.",
				iconName: "FileSearch",
				nextStep: "QUOTE_COLLECT",
				condition: "HAS_NOT_QUOTE_ANALYSIS",
			},
			{
				value: "QUOTE_ANALYZE",
				label: "Analyser un nouveau devis",
				description:
					"J'analyse ce devis et le compare automatiquement avec vos devis existants.",
				iconName: "FileSearch",
				nextStep: "QUOTE_COLLECT",
				condition: "HAS_QUOTE_ANALYSIS",
			},
			{
				label: "Terminer et archiver le projet",
				value: "FINISH_AND_ARCHIVE",
				iconName: "Archive",
				colorScheme: "gray",
				description:
					"Le projet sera classé dans vos archives et vous serez redirigé vers votre tableau de bord.",
				actionStep: "ARCHIVE_AND_REDIRECT",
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
