import type { StepConfig } from "@/types/steps";

export const appartementAccesSteps: Record<string, StepConfig> = {
	APPART_ETAGE: {
		question: "À quel étage se situe votre appartement ?",
		description: "L'étage influence la logistique de livraison des matériaux.",
		inputMode: "text-only",
		completenessWeight: 5,
		nextStep: "APPART_ASCENSEUR",
	},
	APPART_ASCENSEUR: {
		question: "Y a-t-il un ascenseur ?",
		description: "Cela permet d'évaluer la facilité d'accès pour les artisans.",
		inputMode: "none",
		options: [
			{ label: "Oui", value: "true", nextStep: "FINAL_CONFIRM" },
			{ label: "Non", value: "false", nextStep: "FINAL_CONFIRM" },
		],
		completenessWeight: 5,
	},
};
