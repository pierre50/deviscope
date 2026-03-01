import type { StepConfig } from "@deviscope/shared";

export const createElecSteps = (prefix: string): Record<string, StepConfig> =>
	({
		[`${prefix}_ELEC_BASE`]: {
			question: "Quels travaux d'électricité souhaitez-vous réaliser ?",
			description: "Sélectionnez le niveau de rénovation souhaité.",
			inputMode: "none",
			optionsMode: "single",
			options: [
				{
					label: "Rénovation complète de l'installation électrique",
					value: "elec_complet",
				},
				{
					label: "Mise en sécurité d'un tableau électrique",
					value: "elec_securite",
					description:
						"Remplacement par un tableau neuf avec protections différentielles sans changement des câbles.",
				},
			],
			nextStep: `${prefix}_ELEC_BESOINS`,
		},

		[`${prefix}_ELEC_BESOINS`]: {
			question: "Avez-vous d'autres besoins d'alimentation électrique ?",
			description:
				"Mise en place d'un tableau électrique neuf comprise selon la norme NF C 15-100.",
			inputMode: "none",
			optionsMode: "multiple",
			options: [
				{ label: "Pour un radiateur électrique", value: "alim_radiateur" },
				{ label: "Pour un sèche-serviettes", value: "alim_seche_serviette" },
				{
					label: "Pour une climatisation (split intérieur)",
					value: "alim_clim",
				},
				{ label: "Pour un cumulus", value: "alim_cumulus" },
				{ label: "Pour un volet roulant", value: "alim_volet" },
				{ label: "Pour un store extérieur", value: "alim_store" },
				{ label: "Pour une prise extérieure", value: "alim_prise_ext" },
				{ label: "Pour un éclairage extérieur", value: "alim_eclairage_ext" },
			],
			nextStep: null,
		},
	}) as any;
