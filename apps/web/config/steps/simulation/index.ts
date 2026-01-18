import type { StepConfig } from "@deviscope/shared";
import { autoSteps } from "./auto";
import { habitatSteps } from "./habitat";

export const simulationSteps: Partial<Record<string, StepConfig>> = {
	CHOIX_DOMAINE_SIMU: {
		question: "📊 Simulation de budget",
		description: "Dans quel domaine souhaitez-vous estimer vos frais ?",
		addToTitle: true,
		options: [
			{
				label: "🏠 Habitation & Travaux",
				value: "HABITAT",
				tag: "habitat",
				nextStep: "HABITAT_TYPE",
			},
			{
				label: "🚗 Automobile",
				value: "AUTO",
				tag: "automobile",
				nextStep: "AUTO_TYPE",
			},
			/*{
				label: "🌳 Jardin & Extérieur",
				value: "JARDIN",
				iconName: "Leaf",
				nextStep: "JARDIN_TYPE",
			},
			{
				label: "🐜 Nuisibles & Expertise",
				value: "EXPERT",
				iconName: "ShieldAlert",
				nextStep: "EXPERT_TYPE",
			},
			{
				label: "💻 Informatique & Digital",
				value: "TECH",
				iconName: "Laptop",
				nextStep: "TECH_TYPE",
			},*/
		],
	},
	...autoSteps,
	...habitatSteps,
};
