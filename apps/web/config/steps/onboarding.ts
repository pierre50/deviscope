import type { StepConfig, StepId } from "./types";

export const onboardingSteps: Partial<Record<StepId, StepConfig>> = {
	ASK_FIRSTNAME: {
		question:
			"Bienvenue sur Deviscope ! 👋 Pour commencer, quel est votre prénom ?",
		inputMode: "text-only",
		nextStep: "ASK_LASTNAME",
		scope: "profile",
	},
	ASK_LASTNAME: {
		question: "Parfait. Et quel est votre nom ?",
		inputMode: "text-only",
		nextStep: "ASK_ROLE",
		scope: "profile",
	},
	ASK_ROLE: {
		question: "Pour mieux vous accompagner, quel est votre profil ?",
		inputMode: "none",
		options: [
			{ label: "Particulier", value: "individual" },
			{ label: "Artisan / Entrepreneur", value: "pro" },
			{ label: "Gestionnaire / Syndic", value: "manager" },
			{ label: "Investisseur", value: "investor" },
		],
		actionLabel: "Valider mon profil",
		nextStep: "START",
		scope: "profile",
	},
	ASK_LOCATION: {
		question:
			"Une dernière précision : quel est le code postal du projet ? (Cela me permet d'ajuster les prix au marché local)",
		inputMode: "text-only",
		actionLabel: "Valider la zone",
		nextStep: "FINAL_CONFIRM",
	},
};
