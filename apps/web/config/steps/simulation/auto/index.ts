import type { StepConfig } from "@deviscope/shared";

export const autoSteps: Partial<Record<string, StepConfig>> = {
	AUTO_TYPE: {
		question: "🔧 Quel est le domaine d'intervention ?",
		description:
			"Cochez les catégories concernées ou décrivez votre problème directement dans le champ ci-dessous si vous avez un doute.",
		optionsMode: "multiple",
		options: [
			{ label: "Entretien courant (Vidange, filtres...)", value: "revision" },
			{ label: "Mécanique (Panne, moteur, embrayage)", value: "mecanique" },
			{ label: "Freinage & Liaison au sol (Pneus...)", value: "securite" },
			{ label: "Carrosserie & Vitrage", value: "esthetique" },
			{ label: "Diagnostic électronique (Voyant)", value: "diag" },
		],
		inputMode: "text-only",
		nextStep: "AUTO_MODELE",
	},

	AUTO_MODELE: {
		question: "Quel véhicule souhaitez-vous faire réparer ?",
		addToTitle: true,
		description:
			"Marque et modèle (ex: Audi A3) ou l'immatriculation pour plus de précision.",
		inputMode: "text-only",
		conditionalNextSteps: [
			{
				sourceStep: "AUTO_TYPE",
				value: "esthetique",
				nextStep: "AUTO_VIN",
			},
		],
		nextStep: "AUTO_CARBURANT",
	},

	AUTO_CARBURANT: {
		question: "Quelle est la motorisation ?",
		optionsMode: "single",
		options: [
			{ label: "Essence", value: "essence" },
			{ label: "Diesel", value: "diesel" },
			{ label: "Hybride / Hybride Rechargeable", value: "hybride" },
			{ label: "Électrique", value: "electrique" },
		],

		nextStep: "AUTO_BOITE",
	},

	AUTO_BOITE: {
		question: "Type de boîte de vitesses",
		optionsMode: "single",
		options: [
			{ label: "Manuelle", value: "bvm" },
			{ label: "Automatique", value: "bva" },
		],
		nextStep: "AUTO_ANNEE",
	},

	AUTO_ANNEE: {
		question: "Quelle est l'année de mise en circulation ?",
		description: "L'année indiquée sur votre carte grise (Case B).",
		inputMode: "text-only",
		placeholder: "Ex: 2018",
		nextStep: "AUTO_KM",
	},

	AUTO_KM: {
		question: "Quel est le kilométrage actuel ?",
		description:
			"Une estimation précise permet d'anticiper les entretiens liés à l'usure.",
		inputMode: "text-only",
		placeholder: "Ex: 125000",
		nextStep: "AUTO_VIN",
	},

	AUTO_VIN: {
		question: "Numéro de châssis (VIN) - Facultatif",
		description:
			"Code de 17 caractères (Case E de la carte grise). Permet d'identifier vos pièces à 100%.",
		inputMode: "text-only",
		options: [{ label: "Je n'ai pas ma carte grise (Passer)", value: "skip" }],
		nextStep: "AUTO_URGENCE",
	},

	AUTO_URGENCE: {
		question: "État actuel du véhicule",
		optionsMode: "single",
		options: [
			{ label: "Roulant (Tout va bien)", value: "ok" },
			{ label: "Roulant avec voyant/bruit", value: "alerte" },
			{ label: "Immobilisé / En panne", value: "panne" },
		],
		nextStep: "AUTO_PIECES",
	},

	AUTO_PIECES: {
		question: "Préférence pour les pièces de rechange ?",
		description:
			"La loi autorise l'utilisation de pièces issues de l'économie circulaire (occasion).",
		optionsMode: "single",
		options: [
			{ label: "Pièces neuves uniquement", value: "neuf" },
			{
				label: "Pièces d'occasion si possible (moins cher)",
				value: "occasion",
			},
			{ label: "Peu importe, le meilleur rapport qualité/prix", value: "any" },
		],
		nextStep: "AUTO_DETAIL",
	},

	AUTO_DETAIL: {
		question: "Détails de votre demande et photos",
		description:
			"Décrivez les symptômes. Une photo du problème ou de la carte grise aide énormément.",
		inputMode: "mixed",
		allowedFileTypes: "images",
		actionLabel: "Finaliser ma demande",
		nextStep: "LOCATION_CHECK",
	},
};
