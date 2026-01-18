import type { StepConfig } from "@deviscope/shared";
import { appartementAccesSteps } from "./appartementAccessSteps";
import { facadeSteps } from "./facadeSteps";
import { garageSteps } from "./garageSteps";
import { createBaseSteps } from "./steps/base";
import { createCloisonsSteps } from "./steps/cloisons";
import { createCuisineSteps } from "./steps/cuisine";
import { createDemolitionSteps } from "./steps/demolition";
import { createElecSteps } from "./steps/elec";
import { createHvacSteps } from "./steps/hvac";
import { createIsolationSteps } from "./steps/isolation";
import { createMenuiserieSteps } from "./steps/menuiserie";
import { createPlomberieSteps } from "./steps/plomberie";
import { createRevetementsSteps } from "./steps/revetements";
import { createSdbSteps } from "./steps/sdb";

export const createLogementSteps = (
	type: "appartement" | "maison",
): Record<string, StepConfig> => {
	const label = type === "appartement" ? "votre appartement" : "votre maison";
	const prefix = type.toUpperCase();

	return {
		...createBaseSteps(prefix, label, type),
		...createSdbSteps(prefix),
		...createCuisineSteps(prefix),
		...createRevetementsSteps(prefix),
		...createHvacSteps(prefix),
		...createCloisonsSteps(prefix),
		...createElecSteps(prefix),
		...createDemolitionSteps(prefix),
		...createIsolationSteps(prefix),
		...createMenuiserieSteps(prefix),
		...createPlomberieSteps(prefix),
	};
};

export const logementSteps: Partial<Record<string, StepConfig>> = {
	TYPE_LOGEMENT: {
		question: "De quel type de bien s'agit-il ?",
		options: [
			{
				label: "Appartement",
				value: "APPART",
				nextStep: "APPARTEMENT_SURFACE",
			},
			{ label: "Maison", value: "MAISON", nextStep: "MAISON_SURFACE" },
		],
	},
	...createLogementSteps("appartement"),
	...createLogementSteps("maison"),
	...appartementAccesSteps,
	...facadeSteps,
	...garageSteps,
};
