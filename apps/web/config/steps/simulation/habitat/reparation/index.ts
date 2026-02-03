import type { StepConfig } from "@deviscope/shared";

export const reparationSteps: Partial<Record<string, StepConfig>> = {
	REPARATION_START: {
		question:
			"Quel est le problème ? (ex: fissure, fuite, casse). Une photo du dégât est indispensable pour chiffrer la réparation.",
		inputMode: "mixed",
		allowedFileTypes: "images",
		actionLabel: "C'est tout",
		nextStep: "LOCATION_CHECK",
	},
};
