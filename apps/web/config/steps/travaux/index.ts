import type { StepConfig } from "@/types/steps";
import { renovationSteps } from "./renovation";
import { reparationSteps } from "./reparation/";

export const travauxSteps: Record<string, StepConfig> = {
	TRAVAUX_START: {
		question:
			"S'agit-il d'une réparation précise ou d'une rénovation globale ?",
		inputMode: "none",
		options: [
			{
				label: "🛠 Réparation / Dépannage",
				value: "REPARATION",
				nextStep: "REPARATION_START",
			},
			{
				label: "🏗 Rénovation / Amélioration",
				value: "RENOVATION",
				nextStep: "RENOVATION_TYPE",
			},
		],
		completenessWeight: 5,
	},

	...reparationSteps,
	...renovationSteps,
};
