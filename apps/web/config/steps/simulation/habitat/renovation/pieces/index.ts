import type { StepConfig } from "@deviscope/shared";

export const piecesSteps: Partial<Record<string, StepConfig>> = {
	CHOIX_PIECES: {
		question: "Quelles pièces souhaitez-vous rénover ?",
		inputMode: "none",
		optionsMode: "multiple",
		options: [
			{ label: "Salle de bain", value: "sdb" },
			{ label: "Cuisine", value: "cuisine" },
			{ label: "Salon", value: "salon" },
			{ label: "Combles", value: "combles" },
			{ label: "Toilettes", value: "wc" },
			{ label: "Entrée", value: "entree" },
			{ label: "Chambre", value: "chambre" },
			{ label: "Bureau", value: "bureau" },
			{ label: "Buanderie", value: "buanderie" },
			{ label: "Garage", value: "garage" },
		],
		conditionalNextSteps: [
			{ sourceStep: "CHOIX_PIECES", value: "sdb", nextStep: "SDB_COUNT" },
		],
		nextStep: "ADDITIONAL_INFO",
	},
};
