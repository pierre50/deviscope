import type { StepConfig } from "@deviscope/shared";
export const devisSteps: Partial<Record<string, StepConfig>> = {
	DEVIS_START: {
		question: "Quel est le nom de l'entreprise ?",
		addToTitle: true,
		inputMode: "text-only",
		placeholder: "Ex: Plomberie Durand",
		nextStep: "DEVIS_ASSOCIATION_FILES",
	},

	DEVIS_ASSOCIATION_FILES: {
		question: "Quels fichiers appartiennent à **{DEVIS_NOM_ENTREPRISE}** ?",
		description: "Cochez le devis et les photos/annexes liés à cet artisan.",
		inputMode: "file-only",
		actionLabel: "J'ai fini",
		nextStep: "DEVIS_USER_REMARKS",
	},

	DEVIS_USER_REMARKS: {
		question: "Un doute ou une précision pour **{DEVIS_NOM_ENTREPRISE}** ?",
		description:
			"Un détail technique, une inquiétude ou une photo de près d'un défaut à signaler ? (Optionnel)",
		inputMode: "mixed",
		placeholder: "Ex: L'artisan m'a dit que le mur était friable...",
		actionLabel: "J'ai fini",
		nextStep: "ANALYSE_CONFIRM",
	},
};
