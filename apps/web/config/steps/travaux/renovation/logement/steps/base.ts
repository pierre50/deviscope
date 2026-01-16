import type { StepConfig } from "@/types/steps";
import { COMMON_OPTIONS, MAISON_ONLY_OPTIONS } from "./constants";

export const createBaseSteps = (
	prefix: string,
	label: string,
	type: "appartement" | "maison",
): Record<string, StepConfig> => {
	const options =
		type === "maison"
			? [...COMMON_OPTIONS, ...MAISON_ONLY_OPTIONS]
			: COMMON_OPTIONS;

	return {
		[`${prefix}_SURFACE`]: {
			question: `Quelle est la surface totale de ${label} (en m²) ?`,
			inputMode: "text-only",
			completenessWeight: 10,
			nextStep: `${prefix}_PIECES`,
		},

		[`${prefix}_PIECES`]: {
			question: `Combien de pièces comporte ${label} ?`,
			inputMode: "text-only",
			completenessWeight: 10,
			nextStep: `${prefix}_METIERS`,
		},

		[`${prefix}_METIERS`]: {
			question: `Quels travaux voulez-vous effectuer dans ${label} ?`,
			description: "Plusieurs choix possibles.",
			inputMode: "none",
			optionsMode: "multiple",
			options,
			conditionalNextSteps: [
				{
					sourceStep: `${prefix}_METIERS`,
					value: "sdb_wc",
					nextStep: `${prefix}_SDB_COUNT`,
				},
				{
					sourceStep: `${prefix}_METIERS`,
					value: "revêtements",
					nextStep: `${prefix}_REVETEMENTS`,
				},
				{
					sourceStep: `${prefix}_METIERS`,
					value: "hvac",
					nextStep: `${prefix}_HVAC`,
				},
				{
					sourceStep: `${prefix}_METIERS`,
					value: "cloisons",
					nextStep: `${prefix}_CLOISONS`,
				},
				{
					sourceStep: `${prefix}_METIERS`,
					value: "elec",
					nextStep: `${prefix}_ELEC_BASE`,
				},

				{
					sourceStep: `${prefix}_METIERS`,
					value: "isolation",
					nextStep: `${prefix}_ISOLATION`,
				},
				{
					sourceStep: `${prefix}_METIERS`,
					value: "cuisine",
					nextStep: `${prefix}_CUISINE_SURFACE`,
				},
				{
					sourceStep: `${prefix}_METIERS`,
					value: "menuiserie",
					nextStep: `${prefix}_MENUISERIE`,
				},
				{
					sourceStep: `${prefix}_METIERS`,
					value: "demolition",
					nextStep: `${prefix}_DEMOLITION`,
				},
				{
					sourceStep: `${prefix}_METIERS`,
					value: "plomberie",
					nextStep: `${prefix}_PLOMBERIE_TYPE`,
				},
				{
					sourceStep: "TYPE_LOGEMENT",
					value: "APPART",
					nextStep: "APPART_ETAGE",
				},
				{
					sourceStep: "TYPE_LOGEMENT",
					value: "MAISON",
					nextStep: "MAISON_FACADE",
				},
				{
					sourceStep: "TYPE_LOGEMENT",
					value: "MAISON",
					nextStep: "MAISON_GARAGE_SURFACE",
				},
			],
			nextStep: "FINAL_CONFIRM",
			completenessWeight: 30,
		},
	};
};
