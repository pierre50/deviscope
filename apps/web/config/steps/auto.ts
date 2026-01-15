import type { StepConfig } from "@/types/steps";

export const autoSteps: Partial<Record<string, StepConfig>> = {
	AUTO: {
		question:
			"Quel est le modèle et l'année de votre véhicule ? (ex: Golf 7 de 2017)",
		inputMode: "mixed",
		actionLabel: "Modèle renseigné",
		nextStep: "AUTO_DETAIL",
	},
	AUTO_DETAIL: {
		question:
			"Décrivez le problème (mécanique ou carrosserie). Vous pouvez aussi ajouter une photo des dégâts.",
		inputMode: "mixed",
		allowedFileTypes: "images",
		uploadSuccessMessage:
			"Photo enregistrée. Vous pouvez continuer votre description ou ajouter d'autres clichés.",
		actionLabel: "C'est tout bon",
		nextStep: "FINAL_CONFIRM",
	},
};
