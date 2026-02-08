export const FREE_PLAN = {
	id: "free",
	title: "Découverte",
	subtitle: "Testez la puissance de l'IA gratuitement",
	price: "0",
	unit: "/toujours",
	limits: {
		maxProjects: 5,
		maxAnalysesPerProject: 10,
		maxFilesPerAnalysis: 10,
		canExportPdf: true,
		canCompare: true,
		canSimulate: true,
	},
	features: [
		"5 projets gratuits",
		"Simulation de devis par photo",
		"Vérification SIREN & TVA",
		"Analyse IA complète",
		"Comparaison de devis",
		"Export PDF",
	],
};

export const SUBSCRIPTION_PLANS = [
	{
		id: "pro",
		title: "Expert Pro",
		subtitle: "Pour les professionnels et investisseurs",
		stripePriceId: "price_1SyNPBBEqMb6zoEN3lgerGZG", //"TESTprice_1SqMC5B86L3MFR9Xgyr0H3I4",
		price: "29",
		unit: "/mois",
		limits: {
			maxProjects: -1,
			maxAnalysesPerProject: -1,
			maxFilesPerAnalysis: -1,
			canExportPdf: true,
			canCompare: true,
			canSimulate: true,
		},
		features: [
			"Projets illimités",
			"Analyses illimitées par projet",
			"Fichiers illimités par analyse",
			"Export de rapports PDF",
			"Comparaison multi-devis complète",
			"Support prioritaire",
		],
	},
];

// Pour l'instant, vide. À utiliser plus tard si nécessaire.
export const ADD_ON_PLANS = [
	// {
	// 	id: "extra_projects",
	// 	title: "5 projets supplémentaires",
	// 	stripePriceId: "price_...",
	// 	price: "1.99",
	// 	unit: "/une seule fois",
	// 	limits: {
	// 		addProjects: 5,
	// 	},
	// },
];
