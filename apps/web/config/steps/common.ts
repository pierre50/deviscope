import type { StepConfig } from "@deviscope/shared";

export const commonSteps: Partial<Record<string, StepConfig>> = {
	INFO_COLLECT: {
		question:
			"Décrivez votre projet le plus précisément possible. N'hésitez pas à ajouter des photos, des plans ou des devis existants pour obtenir une analyse ultra-précise.",
		description:
			"Plus j'ai de détails (dimensions, matériaux, état actuel), plus mon estimation sera juste.",
		inputMode: "mixed",
		allowedFileTypes: "all",
		actionLabel: "J'ai terminer",
		nextStep: "LOCATION_CHECK",
	},

	QUOTE_COLLECT: {
		question: "Ajoutez les fichiers liés à ce devis",
		description:
			"Téléversez un ou plusieurs fichiers concernant ce devis : PDF du devis, photos du devis papier, photos des travaux ou documents annexes.",
		inputMode: "file-only",
		actionLabel: "J'ai terminer",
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
