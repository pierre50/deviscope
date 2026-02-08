import type { StepConfig } from "@deviscope/shared";
import { devisSteps } from "./devis";
import { simulationSteps } from "./simulation";

export const coreSteps: Partial<Record<string, StepConfig>> = {
	START: {
		question: "Que souhaitez-vous faire ?",
		description: "Choisissez le type d'analyse pour votre projet.",
		addToTitle: true,
		options: [
			{
				value: "HAS_DOCS",
				label: "Analyser mes Devis",
				description: "Vérifier les prix ou comparer plusieurs offres reçues.",
				iconName: "FileSearch",
				colorScheme: "emerald",
				tag: "analyse de devis",
			},
			{
				value: "SIMULATION",
				label: "Simuler un Budget",
				description:
					"Estimer le coût d'une réparation ou de travaux sur photo.",
				iconName: "Calculator",
				tag: "simulation",
				colorScheme: "blue",
			},
			/*{
				value: "SIGNATURE",
				label: "Signer un Devis",
				description:
					"Ajouter votre signature, la date et la mention 'Bon pour accord' sur un PDF.",
				iconName: "PenTool",
				tag: "signature",
				colorScheme: "orange",
				nextStep: "SIGN_START",
			},*/
		],
		nextStep: "CATEGORY_SELECTION",
	},

	CATEGORY_SELECTION: {
		question: "Quel est le domaine de votre projet ?",
		description:
			"Sélectionnez une catégorie pour obtenir une expertise adaptée.",
		addToTitle: true,
		options: [
			{
				value: "building",
				label: "Habitat & Travaux",
				tag: "Bâtiment",
				iconName: "Home",
				colorScheme: "blue",
				description: "Rénovation, gros œuvre, électricité...",
			},
			{
				value: "auto",
				label: "Automobile & Moto",
				tag: "Auto",
				iconName: "Car",
				colorScheme: "orange",
				description: "Mécanique, carrosserie, entretien...",
			},
			{
				value: "garden",
				label: "Jardin & Extérieur",
				tag: "Jardin",
				iconName: "TreePine",
				colorScheme: "emerald",
				description: "Piscine, paysagisme, clôtures...",
			},
			{
				value: "it",
				label: "Services Pro & IT",
				tag: "Informatique",
				iconName: "Laptop",
				colorScheme: "purple",
				description: "Développement, consulting, design...",
			},
		],
		conditionalNextSteps: [
			{
				sourceStep: "START",
				value: "HAS_DOCS",
				nextStep: "DEVIS_START",
			},
		],
		nextStep: "GLOBAL_COLLECT",
	},

	AFTER_ANALYSIS_HUB: {
		question: "Que souhaitez-vous faire ?",
		options: [
			{
				// TODO si simulation existe déjà change le text en refaireSimulation
				label: "Obtenir mon estimation IA",
				value: "NEW_SIMULATION",
				iconName: "Sparkles",
				colorScheme: "blue",
				description:
					"Je vais chiffrer moi-même les réparations pour voir si elles correspondent à votre budget ou vos devis.",
				nextStep: "GLOBAL_COLLECT",
			},
			{
				label: "Comparer avec un ou plusieurs devis",
				value: "DEVIS_START",
				colorScheme: "emerald",
				iconName: "FileSearch",
				description:
					"Vérifiez la cohérence des tarifs et prestations de vos documents par rapport à mon expertise.",
				nextStep: "DEVIS_START",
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

	ADD_MORE_DETAILS: {
		question: "Affiner ou modifier l'expertise",
		description:
			"Ajoutez des photos, des détails oubliés ou modifiez vos informations pour plus de précision.",
		inputMode: "mixed",
		actionLabel: "Enregistrer et continuer",
		nextStep: "ANALYZE_CONFIRM",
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

	ANALYZE_CONFIRM: {
		question:
			"Parfait, j'ai réuni toutes les informations nécessaires pour votre expertise. On lance l'analyse ?",
		actionStep: "START_ANALYZE",
		nextStep: "AFTER_ANALYSIS_HUB",
	},

	...simulationSteps,
	...devisSteps,
};
