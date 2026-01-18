import type { StepConfig } from "@deviscope/shared";

export const createDemolitionSteps = (
	prefix: string,
): Record<string, StepConfig> =>
	({
		[`${prefix}_DEMOLITION`]: {
			question: "Quels travaux de démolition souhaitez-vous réaliser ?",
			description:
				"Les honoraires de l'ingénieur structure sont inclus dans notre estimation pour les travaux porteurs.",
			inputMode: "none",
			optionsMode: "multiple",
			options: [
				{
					label: "Ouverture d'une trémie dans une dalle béton",
					value: "tremie_beton",
				},
				{
					label: "Démolition d'un mur non porteur",
					value: "mur_non_porteur",
				},
				{
					label: "Démolition d'un mur porteur",
					value: "mur_porteur",
					description:
						"Nécessite l'intervention d'un bureau d'études structure.",
				},
				{
					label: "Démolition d'un escalier en béton",
					value: "escalier_beton",
				},
			],
			nextStep: null,
		},
	}) as any;
