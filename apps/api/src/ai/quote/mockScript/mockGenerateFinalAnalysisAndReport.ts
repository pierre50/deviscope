const MOCK_FINAL_RESULTS = [
	// Cas 1 : SDB standard — bon devis, expiré
	{
		titre: "Rénovation Salle de Bain — Plomberie Martin & Fils",
		expertAnalysis: {
			priceFeeling: "COHERENT",
			materialQuality: "CORRECTE",
			expertVerdict:
				"À négocier. Devis bien documenté avec décennale SMABTP et prix cohérents pour Lyon. Attention : devis expiré depuis le 15/01/2025, demandez une mise à jour avant de signer.",
			missingItems: [
				"Mention du délai de rétractation de 14 jours absente.",
				"DTU 65.10 non mentionné pour les travaux de plomberie.",
			],
		},
	},

	// Cas 2 : Toiture suspecte — devis à fuir
	{
		titre: "Réfection Toiture — Couverture Rapide SARL",
		expertAnalysis: {
			priceFeeling: "BAS",
			materialQuality: "BASSE",
			expertVerdict:
				"Refuser. Devis présentant de graves lacunes légales : SIRET absent, aucune assurance décennale, paiement 100% à la commande. Sollicitez d'autres entreprises.",
			missingItems: [
				"Assurance décennale obligatoire pour travaux de toiture.",
				"SIRET de l'entreprise manquant.",
				"Délai de rétractation 14 jours non mentionné.",
				"Conditions de paiement non conformes à la loi.",
				"Échafaudage non précisé dans les postes.",
			],
		},
	},

	// Cas 3 : Isolation RGE — excellent devis
	{
		titre: "Isolation Thermique — IsoRénov Expert",
		expertAnalysis: {
			priceFeeling: "COHERENT",
			materialQuality: "CORRECTE",
			expertVerdict:
				"Signer. Artisan RGE Qualibat, décennale Allianz présente, prix dans la fourchette du marché. Travaux éligibles à MaPrimeRénov' et aux CEE.",
			missingItems: ["Attestation ACERMI à demander à réception des travaux."],
		},
	},

	// Cas 4 : Réparation plomberie — correct mais incomplet
	{
		titre: "Dépannage Plomberie — Remplacement Mitigeur",
		expertAnalysis: {
			priceFeeling: "COHERENT",
			materialQuality: "CORRECTE",
			expertVerdict:
				"À négocier. Devis correct pour une intervention ponctuelle, prix dans la norme parisienne. Devis expiré et délai de rétractation absent — demandez une mise à jour.",
			missingItems: [
				"Délai de rétractation 14 jours non mentionné.",
				"Assurance décennale absente (recommandée même pour dépannage).",
			],
		},
	},
];

export async function mockGenerateFinalAnalysisAndReport(
	quoteAnalysis: Record<string, unknown>,
): Promise<{
	result: Record<string, unknown>;
	fullPromptCapture: { system: string; user: string };
}> {
	await new Promise((resolve) =>
		setTimeout(resolve, 10000 + Math.random() * 2000),
	);

	// Utilise le même index que mockExtractAndAnalyzeQuote si disponible
	const mockIndex = quoteAnalysis._mockIndex as number | undefined;
	const mockResult =
		mockIndex !== undefined
			? (MOCK_FINAL_RESULTS[mockIndex] ?? MOCK_FINAL_RESULTS[0])
			: (() => {
					const classification = quoteAnalysis.classification as
						| { intent?: string }
						| undefined;
					const isReparation = classification?.intent === "REPARATION";
					const pool = isReparation
						? MOCK_FINAL_RESULTS.filter((_, i) => i === 3)
						: MOCK_FINAL_RESULTS.filter((_, i) => i !== 3);
					return (
						pool[Math.floor(Math.random() * pool.length)] ??
						MOCK_FINAL_RESULTS[0]
					);
				})();

	// Nettoyage du _mockIndex avant de retourner
	const { _mockIndex: _, ...cleanQuoteAnalysis } = quoteAnalysis;

	const result = mockResult ?? MOCK_FINAL_RESULTS[0];

	return {
		result: {
			...cleanQuoteAnalysis,
			titre: result?.titre,
			expertAnalysis: result?.expertAnalysis,
		},
		fullPromptCapture: {
			system: "[MOCK] System prompt non généré en mode dev.",
			user: "[MOCK] User prompt non généré en mode dev.",
		},
	};
}
