import type { ComparisonPreGeneratedData } from "../helpers/prepareComparisonData";

const MOCK_COMPARISONS = [
	// Cas 1 : 3 devis SDB — recommandation claire
	{
		syntheseExecutive:
			"L'analyse comparative des 3 devis révèle un écart de 34% entre le moins cher et le plus cher. Plomberie Martin & Fils présente le meilleur rapport qualité/prix avec une décennale SMABTP et un SIRET valide. Couverture Express affiche un prix anormalement bas avec des mentions légales incomplètes, ce qui constitue un risque significatif.",
		analyseParDevis: [
			{
				rang: 1,
				entreprise: "Plomberie Martin & Fils",
				totalHt: 12909,
				totalTtc: 14200,
				noteGlobale: 8.2,
				conformite: {
					mentionsLegales: true,
					assurances: true,
					garanties: true,
					delais: true,
				},
				pointsForts: [
					"Assurance décennale SMABTP présente.",
					"SIRET valide, entreprise saine.",
					"Devis détaillé avec prix unitaires.",
					"Délai d'exécution clairement indiqué.",
				],
				pointsFaibles: ["Délai de rétractation 14 jours non mentionné."],
				justificationNote:
					"Meilleur équilibre prix/conformité du panel. Décennale présente et entreprise vérifiée.",
			},
			{
				rang: 2,
				entreprise: "Rénov Bain Pro",
				totalHt: 13500,
				totalTtc: 14850,
				noteGlobale: 7.1,
				conformite: {
					mentionsLegales: true,
					assurances: true,
					garanties: false,
					delais: true,
				},
				pointsForts: [
					"SIRET valide.",
					"Assurance décennale mentionnée.",
					"Postes bien détaillés.",
				],
				pointsFaibles: [
					"Garanties produits/pose non précisées.",
					"Prix 4.6% plus élevé que le moins cher.",
				],
				justificationNote:
					"Devis solide mais absence de garanties explicites et prix légèrement supérieur au premier.",
			},
			{
				rang: 3,
				entreprise: "Couverture Express",
				totalHt: 9500,
				totalTtc: 10450,
				noteGlobale: 3.4,
				conformite: {
					mentionsLegales: false,
					assurances: false,
					garanties: false,
					delais: false,
				},
				pointsForts: [],
				pointsFaibles: [
					"SIRET absent.",
					"Aucune assurance décennale mentionnée.",
					"Paiement 100% à la commande.",
					"Postes insuffisamment détaillés.",
				],
				justificationNote:
					"Prix attractif mais non conforme légalement. Risque majeur de défaillance.",
			},
		],
		alertesCritiques: [
			{
				type: "prix_anormal",
				entreprise: "Couverture Express",
				description:
					"Prix 34% inférieur aux autres devis — risque de prestations incomplètes ou matériaux low-cost.",
				gravite: "haute",
				montantImpacte: "4 400 €",
				recommandation: "Ne pas retenir ce devis malgré le prix attractif.",
			},
			{
				type: "conformite",
				entreprise: "Couverture Express",
				description:
					"SIRET absent et aucune assurance décennale — devis non conforme.",
				gravite: "haute",
				montantImpacte: "10 450 €",
				recommandation: "Refuser ce devis.",
			},
		],
		classementFinal: [
			{
				rang: 1,
				entreprise: "Plomberie Martin & Fils",
				noteGlobale: 8.2,
				totalTtc: 14200,
				justification:
					"Meilleur rapport qualité/conformité du panel. Décennale SMABTP, SIRET valide, prix cohérent.",
			},
			{
				rang: 2,
				entreprise: "Rénov Bain Pro",
				noteGlobale: 7.1,
				totalTtc: 14850,
				justification:
					"Devis solide mais légèrement plus cher et sans garanties explicites.",
			},
			{
				rang: 3,
				entreprise: "Couverture Express",
				noteGlobale: 3.4,
				totalTtc: 10450,
				justification:
					"Éliminé — non conforme légalement malgré le prix le plus bas.",
			},
		],
		recommandationFinale: {
			devisRecommande: "Plomberie Martin & Fils",
			raisons: [
				"Assurance décennale SMABTP présente et vérifiable.",
				"SIRET valide — entreprise active sans procédure BODACC.",
				"Prix cohérent avec le marché pour une SDB 8m² à Lyon.",
				"Devis le plus détaillé avec prix unitaires clairs.",
			],
			conditions: [
				"Demander l'ajout de la mention délai de rétractation 14 jours.",
				"Vérifier les garanties produits/pose avant signature.",
				"Confirmer le délai de démarrage des travaux.",
			],
			scoreGlobal: 8.2,
		},
		prochainesEtapes: [
			"Contacter Plomberie Martin & Fils pour demander les ajustements mentionnés.",
			"Vérifier l'attestation décennale SMABTP sur le site de l'assureur.",
			"Demander un avenant avec mention du délai de rétractation.",
			"Planifier une visite technique avant signature.",
			"Conserver une copie du devis signé.",
		],
	},

	// Cas 2 : 2 devis isolation RGE
	{
		syntheseExecutive:
			"Comparaison de 2 devis d'isolation thermique. IsoRénov Expert est certifié RGE Qualibat, ce qui ouvre droit aux aides MaPrimeRénov' et CEE. L'écart de 12% entre les deux devis est justifié par la différence de certifications et de qualité des matériaux.",
		analyseParDevis: [
			{
				rang: 1,
				entreprise: "IsoRénov Expert",
				totalHt: 9336,
				totalTtc: 9850,
				noteGlobale: 9.1,
				conformite: {
					mentionsLegales: true,
					assurances: true,
					garanties: true,
					delais: true,
				},
				pointsForts: [
					"Certification RGE Qualibat validée — éligibilité aux aides confirmée.",
					"Assurance décennale Allianz présente.",
					"Certificat ACERMI fourni.",
					"Conditions de paiement adaptées aux aides.",
				],
				pointsFaibles: [],
				justificationNote:
					"Excellent devis, conforme sur tous les points. RGE permet de récupérer jusqu'à 5 000€ d'aides.",
			},
			{
				rang: 2,
				entreprise: "Iso Rapide SARL",
				totalHt: 8200,
				totalTtc: 8651,
				noteGlobale: 5.8,
				conformite: {
					mentionsLegales: true,
					assurances: true,
					garanties: false,
					delais: false,
				},
				pointsForts: ["Prix plus attractif.", "SIRET valide."],
				pointsFaibles: [
					"Non certifié RGE — aucune aide possible.",
					"Délai d'exécution non précisé.",
					"Pas de certificat ACERMI mentionné.",
				],
				justificationNote:
					"Prix bas mais absence de RGE annule l'avantage financier une fois les aides déduites.",
			},
		],
		alertesCritiques: [
			{
				type: "conformite",
				entreprise: "Iso Rapide SARL",
				description:
					"Non certifié RGE — travaux inéligibles aux aides MaPrimeRénov' et CEE.",
				gravite: "moyenne",
				montantImpacte: "Jusqu'à 5 000€ d'aides perdues",
				recommandation:
					"Privilégier IsoRénov Expert pour bénéficier des aides.",
			},
		],
		classementFinal: [
			{
				rang: 1,
				entreprise: "IsoRénov Expert",
				noteGlobale: 9.1,
				totalTtc: 9850,
				justification:
					"RGE certifié, décennale présente, prix net après aides plus avantageux.",
			},
			{
				rang: 2,
				entreprise: "Iso Rapide SARL",
				noteGlobale: 5.8,
				totalTtc: 8651,
				justification:
					"Prix brut inférieur mais absence de RGE rend le coût net plus élevé après aides.",
			},
		],
		recommandationFinale: {
			devisRecommande: "IsoRénov Expert",
			raisons: [
				"Certification RGE Qualibat — éligibilité MaPrimeRénov' et CEE.",
				"Décennale Allianz présente et vérifiable.",
				"Prix net après aides estimé plus bas que le concurrent.",
				"Certificat ACERMI garantissant les performances thermiques.",
			],
			conditions: [
				"Confirmer le montant des aides avec France Rénov' avant signature.",
				"Demander l'attestation RGE en cours de validité.",
				"Vérifier les conditions de paiement liées aux aides.",
			],
			scoreGlobal: 9.1,
		},
		prochainesEtapes: [
			"Contacter France Rénov' pour simuler le montant des aides.",
			"Demander l'attestation RGE Qualibat à jour à IsoRénov Expert.",
			"Signer le devis après confirmation des aides.",
			"Conserver toutes les attestations pour la demande d'aides.",
		],
	},
];

export async function mockGenerateFinalComparison({
	preGeneratedData,
}: {
	preGeneratedData: ComparisonPreGeneratedData;
	openai?: unknown;
	preparedQuotes?: unknown;
	tableauComparatif?: unknown;
	context?: unknown;
}): Promise<{
	result: (typeof MOCK_COMPARISONS)[number];
	fullPromptCapture: { system: string; user: string };
}> {
	// Simule le délai GPT (~4-8s)
	await new Promise((resolve) =>
		setTimeout(resolve, 4000 + Math.random() * 4000),
	);

	// Choisir le mock avec le même nombre de devis si possible
	const nbDevis = preGeneratedData.analyseParDevis?.length ?? 0;
	const pool =
		nbDevis <= 2
			? MOCK_COMPARISONS.filter((_, i) => i === 1)
			: MOCK_COMPARISONS.filter((_, i) => i === 0);

	const result = pool[0]!;

	return {
		result,
		fullPromptCapture: {
			system: "[MOCK] System prompt non généré en mode dev.",
			user: "[MOCK] User prompt non généré en mode dev.",
		},
	};
}
