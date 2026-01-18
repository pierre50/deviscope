import type { StepConfig } from "@deviscope/shared";

export const createCuisineSteps = (
	prefix: string,
): Record<string, StepConfig> =>
	({
		[`${prefix}_CUISINE_SURFACE`]: {
			question: "Quelle est la surface de la cuisine ?",
			inputMode: "text-only",
			nextStep: `${prefix}_CUISINE_ELEMENTS`,
		},

		[`${prefix}_CUISINE_ELEMENTS`]: {
			question: "Quels éléments souhaitez-vous installer dans la cuisine ?",
			optionsMode: "multiple",
			options: [
				{ label: "Meubles de cuisine", value: "meubles" },
				{ label: "Plan de travail", value: "plan_travail" },
				{ label: "Electroménagers", value: "electro" },
			],
			conditionalNextSteps: [
				{
					sourceStep: `${prefix}_CUISINE_ELEMENTS`,
					value: "meubles",
					nextStep: `${prefix}_CUISINE_MEUBLES_TYPE`,
				},
			],
			nextStep: null,
		},

		[`${prefix}_CUISINE_MEUBLES_TYPE`]: {
			question: "Meubles de cuisine (Fourniture et pose comprises)",
			optionsMode: "single",
			options: [
				{ label: "Meubles bas", value: "bas" },
				{ label: "Meubles haut", value: "haut" },
				{ label: "Meubles bas & haut", value: "bas_haut" },
			],
			nextStep: `${prefix}_CUISINE_GAMME`,
		},

		[`${prefix}_CUISINE_GAMME`]: {
			question: "Quelle gamme de cuisine souhaitez-vous installer ?",
			options: [
				{ label: "Entrée de gamme (Leroy Merlin, Ikea…)", value: "eco" },
				{ label: "Moyenne gamme", value: "medium" },
				{ label: "Haut de gamme", value: "premium" },
			],
			nextStep: `${prefix}_CUISINE_CONFIG`,
		},

		[`${prefix}_CUISINE_CONFIG`]: {
			question: "Quelle sera la configuration de vos meubles ?",
			options: [
				{ label: "Linéaire", value: "lineaire" },
				{ label: "En L", value: "l" },
				{ label: "En U", value: "u" },
			],
			nextStep: `${prefix}_CUISINE_ILOT`,
		},

		[`${prefix}_CUISINE_ILOT`]: {
			question: "Souhaitez-vous un îlot central ?",
			options: [
				{ label: "Sans îlot central", value: "no_ilot" },
				{ label: "Avec un îlot central", value: "ilot" },
			],
			nextStep: null,
		},
	}) as any;
