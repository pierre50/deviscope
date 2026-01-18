import type { StepConfig } from "@deviscope/shared";

export const createSdbSteps = (prefix: string): Record<string, StepConfig> =>
	({
		[`${prefix}_SDB_COUNT`]: {
			question: "Combien de salles de bain et/ou wc voulez vous rénover ?",
			inputMode: "text-only",
			description:
				"Exemple : Si vous avez 1 salle de bain + 1 salle d'eau + 1 wc indépendant, choisissez 3",
			nextStep: `${prefix}_SDB_DETAIL_SURFACE`,
		},
		[`${prefix}_SDB_DETAIL_SURFACE`]: {
			question: "Salle de bain n°{n} : Quelle est la surface ?",
			inputMode: "text-only",
			nextStep: `${prefix}_SDB_DETAIL_ELEMENTS`,
			loopConfig: {
				loopId: "sdblist",
			},
		},
		[`${prefix}_SDB_DETAIL_ELEMENTS`]: {
			question: "Quels éléments pour la n°{n} ?",
			optionsMode: "multiple",
			options: [
				{ label: "Baignoire", value: "baignoire" },
				{ label: "Douche", value: "douche" },
				{ label: "Toilettes", value: "toilettes" },
				{ label: "Meubles – vasques", value: "meubles_vasques" },
			],
			loopConfig: {
				counterValueKey: `${prefix}_SDB_COUNT`,
				loopId: "sdblist",
				restartStep: `${prefix}_SDB_DETAIL_SURFACE`,
			},
		},
	}) as any;
