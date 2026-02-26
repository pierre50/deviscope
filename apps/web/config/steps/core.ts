import type { StepConfig } from "@deviscope/shared";

export const coreSteps: Partial<Record<string, StepConfig>> = {
	START: {
		question: "Par où on commence ?",
		description:
			"Ce choix définit uniquement la première étape. Vous pourrez ensuite ajouter des devis ou lancer une estimation.",
		options: [
			{
				value: "QUOTE_ANALYZE",
				label: "Analyser des devis",
				description:
					"Importer un ou plusieurs devis pour vérifier les prix, repérer les oublis et comparer les offres.",
				iconName: "FileSearch",
				colorScheme: "emerald",
				nextStep: "QUOTE_COLLECT",
				tag: "Devis",
			},
			{
				value: "SIMULATION",
				label: "Faire une estimation",
				description:
					"Obtenez une estimation IA de vos travaux à partir de photos ou d'une description.",
				iconName: "Calculator",
				colorScheme: "blue",
				tag: "Estimation",
				nextStep: "INFO_COLLECT",
			},
		],
	},

	AFTER_ANALYSIS_HUB: {
		question: "Que souhaitez-vous faire ?",
		options: [
			{
				// TODO si simulation existe déjà change le text en refaireSimulation
				label: "Obtenir mon estimation IA",
				value: "SIMULATION",
				iconName: "Sparkles",
				colorScheme: "blue",
				description:
					"Je vais chiffrer moi-même les réparations pour voir si elles correspondent à votre budget ou vos devis.",
				nextStep: "INFO_COLLECT",
			},
			{
				label: "Comparer avec un ou plusieurs devis",
				value: "QUOTE_ANALYZE",
				colorScheme: "emerald",
				iconName: "FileSearch",
				description:
					"Vérifiez la cohérence des tarifs et prestations de vos documents par rapport à mon expertise.",
				nextStep: "QUOTE_COLLECT",
			},
			/*{
				label: "Trouver un pro autour de moi",
				value: "FIND_LOCAL_PRO",
				iconName: "MapPin",
				colorScheme: "purple",
				description: "Voir les entreprises recommandées dans votre secteur.",
				nextStep: "PRO_SEARCH_RADIUS",
			},
			{
				value: "SIGNATURE",
				label: "Signer un Devis",
				description:
					"Ajouter votre signature, la date et la mention 'Bon pour accord' sur un PDF.",
				iconName: "PenTool",
				tag: "signature",
				colorScheme: "orange",
				nextStep: "SIGN_START",
			},*/
			{
				label: "Terminer et archiver le projet",
				value: "FINISH_AND_ARCHIVE",
				iconName: "Archive",
				colorScheme: "gray",
				description:
					"Le projet sera classé dans vos archives et vous serez redirigé vers votre tableau de bord.",
				actionStep: "ARCHIVE_AND_REDIRECT",
			},
		],
	},

	ANALYZE_CONFIRM: {
		question:
			"Parfait, j'ai réuni toutes les informations nécessaires pour votre expertise. On lance l'analyse ?",
		actionStep: "START_ANALYZE",
		removeAfterUse: true,
		nextStep: "ANALYZE_DONE",
	},

	ANALYZE_DONE: {
		actionLabel: "Continuer le projet",
		isOptional: true,
		nextStep: "AFTER_ANALYSIS_HUB",
	},
};
