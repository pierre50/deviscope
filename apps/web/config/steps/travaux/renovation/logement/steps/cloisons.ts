import type { StepConfig } from "@/types/steps";

export const createCloisonsSteps = (
	prefix: string,
): Record<string, StepConfig> => ({
	[`${prefix}_CLOISONS`]: {
		question: "Quel type de cloisons ou verrières souhaitez-vous installer ?",
		description: "Sélectionnez les éléments à créer dans votre projet.",
		inputMode: "none",
		optionsMode: "multiple",
		options: [
			{ label: "Cloison", value: "cloison" },
			{ label: "Muret", value: "muret" },
			{ label: "Verrière", value: "verriere" },
			{ label: "Verrière sur muret", value: "verriere_muret" },
		],
		nextStep: null,
	},
});
