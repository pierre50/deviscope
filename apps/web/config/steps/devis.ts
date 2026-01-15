import type { StepConfig } from "@/types/steps";

export const devisSteps: Partial<Record<string, StepConfig>> = {
	DEVIS: {
		question:
			"Souhaitez-vous analyser un seul devis ou comparer plusieurs offres entre elles ?",
		options: [
			{
				label: "🔍 Analyser un devis",
				value: "ANALYZE",
				nextStep: "DEVIS_UPLOAD",
			},
			{
				label: "📊 Comparer des devis",
				value: "COMPARE",
				nextStep: "DEVIS_COMPARE",
			},
		],
	},

	DEVIS_UPLOAD: {
		question:
			"Veuillez charger le devis que vous souhaitez faire analyser (PDF ou Photo).",
		inputMode: "file-only",
		allowedFileTypes: "all",
		uploadSuccessMessage:
			"Fichier ajouté. Vous pouvez en ajouter un autre ou cliquer sur 'Continuer' si vous avez tout transmis.",
		actionLabel: "Continuer vers les questions",
		nextStep: "DEVIS_QUESTIONS",
	},

	DEVIS_QUESTIONS: {
		question:
			"Avez-vous des inquiétudes particulières (prix, matériaux, délais) ou je lance l'analyse globale ?",
		inputMode: "text-only",
		actionLabel: "Lancer l'analyse globale",
		nextStep: "FINAL_CONFIRM",
	},

	DEVIS_COMPARE: {
		question:
			"Veuillez charger vos différents devis (PDF ou Photos). Une fois les fichiers présents, nous lancerons le comparatif.",
		inputMode: "file-only",
		allowedFileTypes: "all",
		uploadSuccessMessage:
			"Devis bien reçu. Ajoutez les suivants ou validez pour comparer.",
		actionLabel: "Tous mes devis sont chargés",
		nextStep: "FINAL_CONFIRM",
	},
};
