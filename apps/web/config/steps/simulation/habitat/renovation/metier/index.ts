import type { StepConfig } from "@deviscope/shared";

export const metierSteps: Partial<Record<string, StepConfig>> = {
	CHOIX_METIER: {
		question: "Quel corps de métier recherchez-vous ?",
		inputMode: "none",
		optionsMode: "multiple",
		options: [
			{ label: "⚡ Électricité", value: "elec" },
			{ label: "🚰 Plomberie", value: "plomb" },
			{ label: "❄️ Chauffage, Clim, VMC", value: "hvac" },
			{ label: "🪟 Fenêtre, Porte, Escalier", value: "menuiserie" },
			{ label: "🎨 Sol, Mur, Peinture", value: "finition" },
			{ label: "🏗️ Gros œuvre", value: "structure" },
			{ label: "🌱 Rénovation énergétique", value: "isolation" },
		],
		nextStep: "DETAILS_TRAVAUX",
	},
};
