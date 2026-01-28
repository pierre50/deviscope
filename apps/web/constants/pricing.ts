export const FREE_PLAN = {
	id: "free",
	title: "Découverte",
	subtitle: "Pour tester l'intelligence Deviscope",
	price: "0",
	unit: "/toujours",
	features: [
		"50 crédits offerts à l'inscription",
		"Vérification SIREN & TVA",
		"Analyse IA Standard",
		"Historique limité à 3 projets",
	],
};

export const SUBSCRIPTION_PLANS = [
	{
		id: "pro",
		title: "Expert Pro",
		subtitle: "Pour les gros projets ou les pros",
		stripePriceId: "price_1SqMC5B86L3MFR9Xgyr0H3I4",
		price: "29",
		unit: "/mois",
		features: [
			"500 crédits inclus chaque mois",
			"Analyse IA ultra-détaillée (prix au m², TJM)",
			"Vérification juridique (SIREN, Assurances, TVA)",
			"Export de rapports PDF certifiés",
			"Comparaison côte à côte de 5 devis",
			"Support expert sous 2h",
		],
	},
];

export const CREDIT_PACKS = [
	{
		id: "pack_5",
		credits: 5,
		title: "Pack Essentiel",
		stripePriceId: "price_1SqMAFB86L3MFR9XtabmZg1d",
		description: "Parfait pour vérifier un petit devis rapidement.",
		price: "4.90",
	},
	{
		id: "pack_20",
		credits: 20,
		title: "Pack Sérénité",
		stripePriceId: "price_1SqMApB86L3MFR9XIV1ORHUf",
		description: "Le meilleur choix pour un projet de rénovation ou auto.",
		price: "14.90",
		highlight: true,
	},
	{
		id: "pack_100",
		credits: 100,
		title: "Pack Master",
		stripePriceId: "price_1SqMBLB86L3MFR9Xs6ap2Iu9",
		description: "Usage intensif, crédits illimités dans le temps.",
		price: "45",
	},
];
