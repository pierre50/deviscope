import type { StepConfig } from "./types";

export const travauxSteps: Partial<Record<string, StepConfig>> = {
	TRAVAUX: {
		question:
			"S'agit-il d'une réparation précise ou d'une rénovation globale ?",
		options: [
			{
				label: "🛠 Réparation / Dépannage",
				value: "REPARATION",
				nextStep: "REPARATION_DETAIL",
			},
			{
				label: "🏗 Rénovation / Amélioration",
				value: "RENOVATION",
				nextStep: "RENOVATION_DETAIL",
			},
		],
	},

	REPARATION_DETAIL: {
		question:
			"Quel est le problème ? (ex: fissure, fuite, casse). Une photo du dégât est indispensable pour chiffrer la réparation.",
		inputMode: "mixed",
		allowedFileTypes: "images",
		uploadSuccessMessage:
			"Fichier ajouté. Je vous écoute pour la suite ou d'autres photos.",
		actionLabel: "C'est tout",
		nextStep: "FINAL_CONFIRM",
	},

	RENOVATION_DETAIL: {
		question:
			"Décrivez votre projet d'aménagement (surface, type de matériaux). Des photos de l'existant aideront à voir la faisabilité.",
		inputMode: "mixed",
		allowedFileTypes: "images",
		uploadSuccessMessage:
			"Bien reçu ! Vous pouvez ajouter des précisions ou d'autres vues.",
		actionLabel: "J'ai terminé",
		nextStep: "FINAL_CONFIRM",
	},
};
