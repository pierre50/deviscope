import type { StepConfig } from "@deviscope/shared";

export const createHvacSteps = (prefix: string): Record<string, StepConfig> =>
	({
		[`${prefix}_HVAC`]: {
			question:
				"Quels travaux de chauffage, climatisation ou ventilation souhaitez-vous réaliser ?",
			description:
				"En général, ces travaux impliquent des modifications supplémentaires non comptabilisées ici. Pour un chiffrage précis, utilisez la rénovation pièce par pièce.",
			inputMode: "none",
			optionsMode: "multiple",
			options: [
				{ label: "Chaudière", value: "chaudiere" },
				{ label: "Plancher chauffant", value: "plancher_chauffant" },
				{ label: "Poêle et insert à bois", value: "poele_bois" },
				{ label: "Radiateur", value: "radiateur" },
				{ label: "Climatisation (AIR-AIR)", value: "clim" },
				{ label: "Ventilation (VMC)", value: "vmc" },
			],
			nextStep: null,
		},
	}) as any;
