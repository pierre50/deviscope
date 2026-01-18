import type { StepConfig } from "@deviscope/shared";

export const createPlomberieSteps = (
	prefix: string,
): Record<string, StepConfig> =>
	({
		[`${prefix}_PLOMBERIE_TYPE`]: {
			question:
				"Quels sont vos besoins en plomberie et production d'eau chaude ?",
			inputMode: "none",
			optionsMode: "multiple",
			options: [
				{ label: "Cumulus standard", value: "cumulus_std" },
				{ label: "Cumulus extra-plat", value: "cumulus_plat" },
				{ label: "Cumulus sous évier", value: "cumulus_evier" },
				{ label: "Chauffe-eau instantané", value: "cumulus_instant" },
				{ label: "Point d'eau extérieur", value: "point_eau_ext" },
			],
			conditionalNextSteps: [
				{
					sourceStep: `${prefix}_PLOMBERIE_TYPE`,
					value: "cumulus_std",
					nextStep: `${prefix}_CUMULUS_STD`,
				},
				{
					sourceStep: `${prefix}_PLOMBERIE_TYPE`,
					value: "cumulus_plat",
					nextStep: `${prefix}_CUMULUS_PLAT`,
				},
			],
			nextStep: null,
		},

		[`${prefix}_CUMULUS_STD`]: {
			question: "Quelle capacité pour votre cumulus standard ?",
			options: [
				{ label: "50L (1 pers)", value: "50l" },
				{ label: "100L (2 pers)", value: "100l" },
				{ label: "150L (3 pers)", value: "150l" },
				{ label: "200L (4 pers)", value: "200l" },
				{ label: "300L (6 pers)", value: "300l" },
			],
			nextStep: null,
		},

		[`${prefix}_CUMULUS_PLAT`]: {
			question: "Quelle capacité pour votre cumulus extra-plat ?",
			options: [
				{ label: "40L (1 pers)", value: "40l" },
				{ label: "60L (2 pers)", value: "60l" },
				{ label: "80L (3 pers)", value: "80l" },
				{ label: "100L (4 pers)", value: "100l" },
				{ label: "120L (5 pers)", value: "120l" },
				{ label: "150L (6 pers)", value: "150l" },
			],
			nextStep: null,
		},
	}) as any;
