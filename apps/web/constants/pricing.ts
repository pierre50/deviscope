export const FREE_PLAN = {
	id: "free",
	title: "Découverte",
	subtitle: "Testez la puissance de l'IA gratuitement",
	price: "0",
	unit: "/toujours",
	features: [
		"10 crédits offerts (2 analyses complètes)",
		"Simulation de devis par photo",
		"Vérification SIREN & TVA",
		"Analyse IA Standard",
		"Historique limité à 3 projets",
	],
};

export const SUBSCRIPTION_PLANS = [
	{
		id: "pro",
		title: "Expert Pro",
		subtitle: "La solution ultime pour investisseurs et pros",
		stripePriceId: "price_1SqMC5B86L3MFR9Xgyr0H3I4",
		price: "29",
		unit: "/mois",
		features: [
			"500 crédits inclus / mois",
			"Analyses IA ultra-détaillées (m², TJM, Matériaux)",
			"Vérification juridique (Assurances, SIREN, TVA)",
			"Export de rapports PDF personnalisés",
			"Comparaison côte à côte de 5 devis",
			"Support prioritaire sous 2h",
		],
	},
];

export const CREDIT_PACKS = [
	{
		id: "pack_5",
		credits: 5,
		title: "Pack Unitaire",
		stripePriceId: "price_1SqMAFB86L3MFR9XtabmZg1d",
		description: "Idéal pour une analyse ou simulation rapide.",
		price: "4.90",
	},
	{
		id: "pack_20",
		credits: 20,
		title: "Pack Projet", // Le pack le plus populaire pour comparer
		stripePriceId: "price_1SqMApB86L3MFR9XIV1ORHUf",
		description: "Parfait pour comparer 4 devis ou simulations.",
		price: "14.90",
		highlight: true,
	},
	{
		id: "pack_100",
		credits: 100,
		title: "Pack Master",
		stripePriceId: "price_1SqMBLB86L3MFR9Xs6ap2Iu9",
		description: "Pour un gros chantier. Crédits valables à vie.",
		price: "45",
	},
];
