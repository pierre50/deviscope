import type { StepConfig } from "@deviscope/shared";

export const devisSteps: Partial<Record<string, StepConfig>> = {
	DEVIS_START: {
		question: "Ajoutez les fichiers liés à ce devis",
		description:
			"Téléversez un ou plusieurs fichiers concernant ce devis : PDF du devis, photos du devis papier, photos des travaux ou documents annexes.",
		inputMode: "file-only",
		actionLabel: "Analyser le devis",
		nextStep: "ANALYSE_CONFIRM",
	},
};
