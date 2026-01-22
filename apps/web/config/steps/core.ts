import type { StepConfig } from "@deviscope/shared";
import { devisSteps } from "./devis";
import { simulationSteps } from "./simulation";

export const coreSteps: Partial<Record<string, StepConfig>> = {
	START: {
		question: "Quel est le domaine de votre projet ?",
		description:
			"Sélectionnez une catégorie pour obtenir une expertise adaptée.",
		addToTitle: true,
		nextStep: "ACTION_SELECTION",
		options: [
			{
				value: "building",
				label: "🏠 Bâtiment / Travaux",
				tag: "Bâtiment",
			},
			{
				value: "auto",
				label: "🚗 Automobile / Moto",
				tag: "Automobile",
			},
			{
				value: "health",
				label: "🦷 Santé / Dentaire",
				tag: "Santé",
			},
			{
				value: "garden",
				label: "🌳 Jardin / Paysagisme",
				tag: "Jardin",
			},
			{ value: "it", label: "💻 Informatique", tag: "Informatique" },
			{ value: "other", label: "📦 Autre", tag: "Autre" },
		],
	},
	ACTION_SELECTION: {
		question: "Que souhaitez-vous faire ?",
		description: "Choisissez le type d'analyse pour votre projet.",
		addToTitle: true,
		options: [
			{
				value: "HAS_DOCS",
				label: "🔍 Analyser mes Devis",
				description: "Vérifier les prix ou comparer plusieurs offres reçues.",
				iconName: "FileSearch",
				colorScheme: "emerald",
				tag: "analyse",
				nextStep: "DEVIS_START",
			},
			{
				value: "SIMULATION",
				label: "📊 Simuler un Budget",
				description:
					"Estimer le coût d'une réparation ou de travaux sur photo.",
				iconName: "Calculator",
				tag: "simulation",
				colorScheme: "blue",
			},
		],
		nextStep: "GLOBAL_COLLECT",
		/*conditionalNextSteps: [
			{
				sourceStep: "START",
				value: "building",
				nextStep: "GLOBAL_COLLECT",
			},
			{
				sourceStep: "START",
				value: "auto",
				nextStep: "GLOBAL_COLLECT",
			},
			{
				sourceStep: "START",
				value: "building",
				nextStep: "GLOBAL_COLLECT",
			},
			{
				sourceStep: "START",
				value: "auto",
				nextStep: "GLOBAL_COLLECT",
			},
			{
				sourceStep: "START",
				value: "building",
				nextStep: "GLOBAL_COLLECT",
			},
			{
				sourceStep: "START",
				value: "auto",
				nextStep: "GLOBAL_COLLECT",
			},
			{
				sourceStep: "START",
				value: "building",
				nextStep: "GLOBAL_COLLECT",
			},
			{
				sourceStep: "START",
				value: "auto",
				nextStep: "GLOBAL_COLLECT",
			},
		],*/
	},

	AFTER_ANALYSIS_HUB: {
		question: "### 🔍 Analyse terminée ! Quelle est la suite ?",
		description:
			"L'estimation est prête. Vous pouvez maintenant affiner le résultat, comparer vos devis ou trouver un professionnel.",
		options: [
			/*{
				label: "Obtenir mon estimation IA",
				value: "START_SIMULATION",
				iconName: "Sparkles",
				description:
					"Je vais chiffrer moi-même les réparations pour voir si elles correspondent à votre budget ou vos devis.",
				nextStep: "SIMULATION_START",
				//TODOCONDITION : HAS NO SIMULATION YET
			},*/
			{
				label: "Comparer avec un ou plusieurs devis",
				value: "COMPARE_QUOTE",
				iconName: "FileSearch",
				description:
					"Vérifiez la cohérence des tarifs et prestations de vos documents par rapport à mon expertise.",
				nextStep: "DEVIS_START",
			},
			{
				label: "Affiner ou modifier l'expertise",
				value: "REFINE_ANALYSIS",
				iconName: "PlusCircle",
				description:
					"Ajoutez des photos, des détails oubliés ou modifiez vos informations pour plus de précision.",
				nextStep: "ADD_MORE_DETAILS",
			},
			{
				label: "Trouver un pro autour de moi",
				value: "FIND_LOCAL_PRO",
				iconName: "MapPin",
				description: "Voir les entreprises recommandées dans votre secteur.",
				nextStep: "PRO_SEARCH_RADIUS",
			},
			{
				label: "Terminer et archiver le projet",
				value: "FINISH_AND_ARCHIVE",
				iconName: "Archive",
				description:
					"Le projet sera classé dans vos archives et vous serez redirigé vers votre tableau de bord.",
				actionStep: "ARCHIVE_AND_REDIRECT",
			},
		],
	},

	ADD_MORE_DETAILS: {
		question: "Affiner ou modifier l'expertise",
		description:
			"Ajoutez des photos, des détails oubliés ou modifiez vos informations pour plus de précision.",
		inputMode: "mixed",
		actionLabel: "Enregistrer et continuer",
		nextStep: "ANALYSE_CONFIRM",
	},

	PRO_SEARCH_RADIUS: {
		question: "📍 Rayon de recherche",
		description:
			"Dans quel périmètre souhaitez-vous trouver un professionnel ?",
		options: [
			{ label: "5 km", value: "5" },
			{ label: "10 km", value: "10" },
			{ label: "25 km", value: "25" },
			{ label: "Peu importe", value: "99" },
		],
		actionStep: "SEARCH_PRO",
	},

	ANALYSE_CONFIRM: {
		question:
			"Parfait, j'ai réuni toutes les informations nécessaires pour votre expertise. On lance l'analyse ?",
		actionStep: "START_ANALYSE",
		nextStep: "AFTER_ANALYSIS_HUB",
	},

	...simulationSteps,
	...devisSteps,
};
