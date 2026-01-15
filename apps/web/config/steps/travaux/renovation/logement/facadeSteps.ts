import type { StepConfig } from "@/types/steps";

export const facadeSteps: Record<string, StepConfig> = {
	MAISON_FACADE: {
		question: "Quels travaux souhaitez-vous réaliser sur votre façade ?",
		description:
			"Sélectionnez le type d'intervention nécessaire pour vos murs extérieurs.",
		inputMode: "none",
		optionsMode: "multiple",
		options: [
			{ label: "Ravalement", value: "ravalement" },
			{ label: "Ravalement avec isolation", value: "ravalement_isolation" },
			{ label: "Nettoyage", value: "nettoyage" },
		],
		nextStep: "MAISON_FACADE_SURFACE",
	},

	MAISON_FACADE_SURFACE: {
		question: "Quelle est la surface totale de la façade (en m²) ?",
		description:
			"Dimensions en m² (largeur x longueur). Utilisez le point (.) pour les décimales. ex : 45.5 m²",
		inputMode: "text-only",
		nextStep: null,
	},
};
