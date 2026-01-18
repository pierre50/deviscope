import type { StepConfig } from "@deviscope/shared";

export const createRevetementsSteps = (
	prefix: string,
): Record<string, StepConfig> =>
	({
		[`${prefix}_REVETEMENTS`]: {
			question: `Quels types de revêtements souhaitez-vous pour la rénovation ?`,
			description:
				"Sélectionnez les travaux que vous souhaitez réaliser. En fonction de vos choix, différentes options seront affichées pour chaque catégorie.",
			inputMode: "none",
			optionsMode: "multiple",
			options: [
				{ label: "Sols", value: "sols" },
				{ label: "Murs", value: "murs" },
				{ label: "Plafond", value: "plafond" },
				{ label: "Peinture d'éléments", value: "peinture_elements" },
			],
			nextStep: null,
		},
	}) as any;
