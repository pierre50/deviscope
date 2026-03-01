import type { StepConfig, StepId } from "@deviscope/shared";

export const commonSteps: Partial<Record<StepId, StepConfig>> = {
	INFO_COLLECT: {
		question: "Décrivez votre projet le plus précisément possible.",
		description:
			"Photos, plans, dimensions, matériaux, état actuel — plus j'ai de détails, plus mon estimation sera juste.",
		inputMode: "mixed",
		allowedFileTypes: "all",
		actionLabel: "J'ai terminé",
		nextStep: "LOCATION_CHECK",
	},

	QUOTE_COLLECT: {
		question: "Ajoutez le ou les fichiers liés à ce devis.",
		description:
			"PDF, photo du devis papier, documents annexes — tous les formats sont acceptés.",
		inputMode: "file-only",
		actionLabel: "J'ai terminé",
		nextStep: "LOCATION_CHECK",
	},

	LOCATION_CHECK: {
		question:
			"Lieu de l'expertise, les tarifs varient selon la région. Votre projet se situe-t-il bien à **{profile.zipCode} ({profile.region})** ?",
		description: "Cela me permet d'ajuster mes bases de prix au marché local.",
		options: [
			{
				label: "Oui, c'est exact",
				value: "CURRENT_LOCATION",
				nextStep: "ANALYZE_CONFIRM",
			},
			{
				label: "Non, changer le lieu",
				value: "CHANGE_LOCATION",
				nextStep: "LOCATION_UPDATE",
			},
		],
	},

	LOCATION_UPDATE: {
		question: "Quel est le code postal du projet ?",
		description: "Cela me permet d'ajuster mes bases de prix au marché local.",
		inputMode: "text-only",
		placeholder: "Ex: 33000",
		nextStep: "ANALYZE_CONFIRM",
	},
};
