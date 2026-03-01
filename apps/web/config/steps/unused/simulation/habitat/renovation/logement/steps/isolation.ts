import type { StepConfig } from "@deviscope/shared";

export const createIsolationSteps = (
	prefix: string,
): Record<string, StepConfig> =>
	({
		[`${prefix}_ISOLATION`]: {
			question: "Quels travaux d'isolation souhaitez-vous réaliser ?",
			description:
				"L'isolation permet d'améliorer la performance énergétique de votre logement.",
			inputMode: "none",
			optionsMode: "multiple",
			options: [
				{ label: "Toiture", value: "toiture" },
				{ label: "Plancher sous toiture", value: "plancher_sous_toiture" },
				{ label: "Dalle", value: "dalle" },
				{ label: "Mur", value: "mur" },
				{ label: "Plafond", value: "plafond" },
			],
			nextStep: null,
		},
	}) as any;
