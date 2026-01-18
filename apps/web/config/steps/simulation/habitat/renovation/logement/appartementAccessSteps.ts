import type { StepConfig } from "@deviscope/shared";

export const appartementAccesSteps: Record<string, StepConfig> = {
	APPART_ETAGE: {
		question: "À quel étage se situe votre appartement ?",
		description: "L'étage influence la logistique de livraison des matériaux.",
		inputMode: "text-only",
		nextStep: "APPART_ASCENSEUR",
	},
	APPART_ASCENSEUR: {
		question: "Y a-t-il un ascenseur ?",
		description: "Cela permet d'évaluer la facilité d'accès pour les artisans.",
		inputMode: "none",
		options: [
			{ label: "Oui", value: "true" },
			{ label: "Non", value: "false" },
		],
		nextStep: "LOCATION_CHECK",
	},
};
