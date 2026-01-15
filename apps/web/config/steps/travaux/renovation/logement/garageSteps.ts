import type { StepConfig } from "@/types/steps";

export const garageSteps: Record<string, StepConfig> = {
	MAISON_GARAGE_SURFACE: {
		question: "Quelle est la surface de votre garage (en m²) ?",
		description: "Saisissez la surface ou sélectionnez le format standard.",
		inputMode: "text-only",
		options: [{ label: "Format Standard (15 m²)", value: "15" }],
		nextStep: "MAISON_GARAGE_TRAVAUX",
	},

	MAISON_GARAGE_TRAVAUX: {
		question: "Quel type de travaux souhaitez-vous réaliser ?",
		description:
			"Précisez s'il s'agit d'une simple remise à neuf ou d'un changement de destination.",
		inputMode: "none",
		optionsMode: "single",
		options: [
			{ label: "Rénovation du garage", value: "renovation_simple" },
			{
				label: "Convertir mon garage en habitation",
				value: "conversion_habitation",
				description:
					"Inclut l'isolation thermique et les finitions pour une pièce de vie.",
			},
		],
		nextStep: null,
	},
};
