const MOCK_FINAL_RESULTS = [
	// Cas 1 : SDB standard — bon devis, expiré
	{
		titre: "Rénovation Salle de Bain — Plomberie Martin & Fils",
		globalScore: 72,
		recommendation: "NEGOCIER",
		isExpired: true,
		expirationDate: "2025-01-15",
		expertVerdict:
			"À négocier. Devis bien documenté avec décennale SMABTP et prix cohérents pour Lyon. Attention : devis expiré depuis le 15/01/2025, demandez une mise à jour avant de signer.",
		priceFeeling: "COHERENT",
		materialQuality: "CORRECTE",
		strengths: [
			"Entreprise vérifiée et active.",
			"Assurance décennale présente (SMABTP).",
			"Devis détaillé avec prix unitaires.",
			"Délai de réalisation clairement indiqué.",
		],
		redFlags: [
			"Devis expiré le 15/01/2025 — demandez une mise à jour avant de signer.",
		],
		missingItems: [
			"Mention du délai de rétractation de 14 jours absente.",
			"DTU 65.10 non mentionné pour les travaux de plomberie.",
		],
	},

	// Cas 2 : Toiture suspecte — devis à fuir
	{
		titre: "Réfection Toiture — Couverture Rapide SARL",
		globalScore: 18,
		recommendation: "REFUSER",
		isExpired: false,
		expirationDate: null,
		expertVerdict:
			"Refuser. Devis présentant de graves lacunes légales : SIRET absent, aucune assurance décennale, paiement 100% à la commande. Sollicitez d'autres entreprises.",
		priceFeeling: "BAS",
		materialQuality: "BASSE",
		strengths: [],
		redFlags: [
			"SIRET absent — impossible de vérifier l'entreprise.",
			"Aucune assurance décennale mentionnée.",
			"Paiement 100% à la commande : pratique illégale pour les travaux > 3 000 €.",
			"Aucun numéro de devis, ni validité, ni délai d'exécution précisés.",
		],
		missingItems: [
			"Assurance décennale obligatoire pour travaux de toiture.",
			"SIRET de l'entreprise manquant.",
			"Délai de rétractation 14 jours non mentionné.",
			"Conditions de paiement non conformes à la loi.",
			"Échafaudage non précisé dans les postes.",
		],
	},

	// Cas 3 : Isolation RGE — excellent devis
	{
		titre: "Isolation Thermique — IsoRénov Expert",
		globalScore: 91,
		recommendation: "SIGNER",
		isExpired: false,
		expirationDate: "2025-02-20",
		expertVerdict:
			"Signer. Artisan RGE Qualibat, décennale Allianz présente, prix dans la fourchette du marché. Travaux éligibles à MaPrimeRénov' et aux CEE.",
		priceFeeling: "COHERENT",
		materialQuality: "CORRECTE",
		strengths: [
			"Certification RGE Qualibat validée — éligibilité aux aides confirmée.",
			"Entreprise vérifiée et active.",
			"Assurance décennale Allianz présente.",
			"Devis détaillé avec prix unitaires.",
			"Conditions de paiement adaptées aux aides financières.",
		],
		redFlags: [],
		missingItems: ["Attestation ACERMI à demander à réception des travaux."],
	},

	// Cas 4 : Réparation plomberie — correct mais incomplet
	{
		titre: "Dépannage Plomberie — Remplacement Mitigeur",
		globalScore: 64,
		recommendation: "NEGOCIER",
		isExpired: true,
		expirationDate: "2025-01-10",
		expertVerdict:
			"À négocier. Devis correct pour une intervention ponctuelle, prix dans la norme parisienne. Devis expiré et délai de rétractation absent — demandez une mise à jour.",
		priceFeeling: "COHERENT",
		materialQuality: "CORRECTE",
		strengths: [
			"Entreprise vérifiée et active.",
			"Délai d'intervention sous 24h clairement indiqué.",
			"Forfait déplacement séparé et transparent.",
		],
		redFlags: [
			"Devis expiré le 10/01/2025 — demandez une mise à jour avant de signer.",
		],
		missingItems: [
			"Délai de rétractation 14 jours non mentionné.",
			"Assurance décennale absente (recommandée même pour dépannage).",
		],
	},
];

export async function mockGenerateFinalAnalysisAndReport(
	quoteAnalysis: any,
): Promise<{
	result: any;
	fullPromptCapture: { system: string; user: string };
}> {
	await new Promise((resolve) =>
		setTimeout(resolve, 10000 + Math.random() * 2000),
	);

	// Utilise le même index que mockExtractAndAnalyzeQuote si disponible
	const mockIndex = quoteAnalysis._mockIndex;
	const mockResult =
		mockIndex !== undefined
			? MOCK_FINAL_RESULTS[mockIndex]!
			: (() => {
					const isReparation =
						quoteAnalysis?.classification?.intent === "REPARATION";
					const pool = isReparation
						? MOCK_FINAL_RESULTS.filter((_, i) => i === 3)
						: MOCK_FINAL_RESULTS.filter((_, i) => i !== 3);
					return pool[Math.floor(Math.random() * pool.length)]!;
				})();

	// Nettoyage du _mockIndex avant de retourner
	const { _mockIndex: _, ...cleanQuoteAnalysis } = quoteAnalysis;

	return {
		result: {
			...cleanQuoteAnalysis,
			titre: mockResult.titre,
			isExpired: mockResult.isExpired,
			expirationDate: mockResult.expirationDate,
			expertAnalysis: {
				globalScore: mockResult.globalScore,
				recommendation: mockResult.recommendation,
				priceFeeling: mockResult.priceFeeling,
				materialQuality: mockResult.materialQuality,
				strengths: mockResult.strengths,
				redFlags: mockResult.redFlags,
				missingItems: mockResult.missingItems,
			},
			expertVerdict: mockResult.expertVerdict,
		},
		fullPromptCapture: {
			system: "[MOCK] System prompt non généré en mode dev.",
			user: "[MOCK] User prompt non généré en mode dev.",
		},
	};
}
