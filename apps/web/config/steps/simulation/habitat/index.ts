import type { StepConfig } from "@deviscope/shared";
import { renovationSteps } from "./renovation";
import { reparationSteps } from "./reparation";

export const habitatSteps: Record<string, StepConfig> = {
	HABITAT_TYPE: {
		question:
			"S'agit-il d'une réparation précise ou d'une rénovation globale ?",
		inputMode: "none",
		addToTitle: true,
		options: [
			{
				label: "🛠 Réparation / Dépannage",
				value: "REPARATION",
				tag: "réparation",
				nextStep: "REPARATION_START",
			},
			{
				label: "🏗 Rénovation / Amélioration",
				value: "RENOVATION",
				tag: "renovation",
				nextStep: "RENOVATION_TYPE",
			},
		],
	},

	...reparationSteps,
	...renovationSteps,
};
