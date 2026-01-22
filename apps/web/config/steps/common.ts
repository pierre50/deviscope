import type { StepConfig } from "@deviscope/shared";

export const commonSteps: Partial<Record<string, StepConfig>> = {
	GLOBAL_COLLECT: {
		question:
			"Décrivez votre projet le plus précisément possible. N'hésitez pas à ajouter des photos, des plans ou des devis existants pour obtenir une analyse ultra-précise.",
		description:
			"Plus j'ai de détails (dimensions, matériaux, état actuel), plus mon estimation sera juste.",
		inputMode: "mixed",
		allowedFileTypes: "all",
		uploadSuccessMessage:
			"Document bien reçu ! Vous pouvez en ajouter d'autres ou me donner plus de détails par écrit.",
		actionLabel: "J'ai terminé",
		nextStep: "LOCATION_CHECK",
	},

	ADDITIONAL_INFO: {
		question: "📝 Avez-vous d'autres précisions à ajouter ?",
		description:
			"C'est le moment de me donner le champ libre. Vous pouvez décrire des détails invisibles sur les photos, mentionner une urgence ou une contrainte particulière.",
		inputMode: "text-only",
		nextStep: "LOCATION_CHECK",
		actionLabel: "J'ai fini",
		options: [
			{
				label: "Non, c'est tout pour moi",
				value: "NO_ADDITIONAL_INFO",
				iconName: "ArrowRight",
				nextStep: "LOCATION_CHECK",
			},
		],
	},

	LOCATION_CHECK: {
		// TODO: condition hide it if already have the value
		question:
			"📍 Lieu de l'expertise, les tarifs varient selon la région. Votre projet se situe-t-il bien à **{profile.zipCode} ({profile.region})** ?",
		description: "Cela me permet d'ajuster mes bases de prix au marché local.",
		options: [
			{
				label: "Oui, c'est exact",
				value: "CURRENT_LOCATION",
				iconName: "Check",
				nextStep: "ANALYSE_CONFIRM",
			},
			{
				label: "Non, changer le lieu",
				value: "CHANGE_LOCATION",
				iconName: "MapPin",
				nextStep: "LOCATION_UPDATE",
			},
		],
	},

	LOCATION_UPDATE: {
		question: "### 📮 Quel est le code postal du projet ?",
		inputMode: "text-only",
		placeholder: "Ex: 33000",
		nextStep: "ANALYSE_CONFIRM",
	},
};
