import type { StepConfig } from "@deviscope/shared";
import { logementSteps } from "./logement";
import { metierSteps } from "./metier";
import { piecesSteps } from "./pieces";

export const renovationSteps: Partial<Record<string, StepConfig>> = {
	RENOVATION_TYPE: {
		question: "Quelle est l'ampleur de votre projet ?",
		options: [
			{
				label: "🏠 Tout le logement",
				value: "TOTAL",
				nextStep: "TYPE_LOGEMENT",
			},
			{ label: "🛋️ Pièce par pièce", value: "PIECES", nextStep: "CHOIX_PIECES" },
			{
				label: "🛠️ Travaux à la carte",
				value: "METIER",
				nextStep: "CHOIX_METIER",
			},
		],
	},
	...logementSteps,
	...piecesSteps,
	...metierSteps,
};
