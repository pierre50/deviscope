import type { StepConfig } from "@deviscope/shared";

export const commonSteps: Partial<Record<string, StepConfig>> = {
	LOCATION_CHECK: {
		question:
			"📍 Lieu de l'expertise, les tarifs varient selon la région. Votre projet se situe-t-il bien à **{profile.zipCode} ({profile.region})** ?",
		description: "Cela me permet d'ajuster mes bases de prix au marché local.",
		options: [
			{
				label: "Oui, c'est exact",
				value: "CURRENT_LOCATION",
				iconName: "Check",
				nextStep: "FINAL_CONFIRM",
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
		nextStep: "FINAL_CONFIRM",
	},
};
