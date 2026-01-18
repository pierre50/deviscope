import type { StepConfig } from "@deviscope/shared";
export const devisSteps: Partial<Record<string, StepConfig>> = {
	DEVIS_COUNT: {
		question: "🏢 Combien d'entreprises souhaitez-vous comparer ?",
		inputMode: "text-only",
		description: "Si vous n'avez qu'un seul devis, indiquez 1.",
		nextStep: "DEVIS_NOM_ENTREPRISE",
	},

	DEVIS_NOM_ENTREPRISE: {
		question: "Quel est le nom de l'entreprise n°{n} ?",
		addToTitle: true,
		inputMode: "text-only",
		placeholder: "Ex: Plomberie Durand",
		nextStep: "DEVIS_ASSOCIATION_FILES",
		loopConfig: {
			loopId: "devislist",
		},
	},

	DEVIS_ASSOCIATION_FILES: {
		question:
			"Quels fichiers appartiennent à **{DEVIS_NOM_ENTREPRISE}** (n°{n}) ?",
		description: "Cochez le devis et les photos/annexes liés à cet artisan.",
		inputMode: "file-only",
		actionLabel: "J'ai fini",
		loopConfig: {
			counterValueKey: "DEVIS_COUNT",
			loopId: "devislist",
			restartStep: "DEVIS_NOM_ENTREPRISE",
		},
		nextStep: "FLASH_SCAN_START",
	},
};
