import type { StepConfig } from "@deviscope/shared";

export const createMenuiserieSteps = (
	prefix: string,
): Record<string, StepConfig> =>
	({
		[`${prefix}_MENUISERIE`]: {
			question: "Quel type de menuiserie souhaitez-vous installer ?",
			description:
				"Vous pouvez sélectionner plusieurs éléments (bois, PVC, alu, etc.).",
			inputMode: "none",
			optionsMode: "multiple",
			options: [
				{ label: "Fenêtres", value: "fenetres" },
				{ label: "Porte fenêtres", value: "porte_fenetres" },
				{ label: "Baie coulissante", value: "baie_coulissante" },
				{ label: "Fenêtre de toit (Velux)", value: "velux" },
				{ label: "Porte d'entrée", value: "porte_entree" },
				{ label: "Porte d'intérieur", value: "porte_interieur" },
				{ label: "Volets", value: "volets" },
				{ label: "Escalier", value: "escalier" },
			],
			nextStep: null,
		},
	}) as any;
