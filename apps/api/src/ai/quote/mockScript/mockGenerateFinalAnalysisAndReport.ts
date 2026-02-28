const MOCK_FINAL_RESULTS = [
	// Cas 1 : SDB standard — bon devis
	{
		titre: "Rénovation Salle de Bain — Plomberie Martin & Fils",
		globalScore: 82,
		expertVerdict:
			"Devis sérieux et bien documenté. L'entreprise est vérifiée, la décennale SMABTP est présente et le prix est cohérent pour une rénovation complète de 8m² à Lyon. Recommandation : signer après vérification du délai de rétractation.",
		priceFeeling: "COHERENT",
		materialQuality: "CORRECTE",
		strengths: [
			"Entreprise vérifiée et active.",
			"Assurance décennale présente (SMABTP).",
			"Devis détaillé avec prix unitaires.",
			"Délai de réalisation clairement indiqué.",
		],
		redFlags: [],
		missingItems: [
			"Mention du délai de rétractation de 14 jours absente.",
			"DTU 65.10 non mentionné pour les travaux de plomberie.",
		],
	},

	// Cas 2 : Toiture suspecte — devis à fuir
	{
		titre: "Réfection Toiture — Couverture Rapide SARL",
		globalScore: 18,
		expertVerdict:
			"Devis présentant de graves lacunes légales : SIRET absent, aucune assurance décennale mentionnée, paiement 100% à la commande. Ces éléments constituent des signaux d'alarme sérieux. Recommandation : refuser ce devis et solliciter d'autres entreprises.",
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
		expertVerdict:
			"Excellent devis, artisan RGE certifié Qualibat, décennale Allianz présente, prix dans la fourchette du marché pour une isolation combles + plancher. Les travaux sont éligibles à MaPrimeRénov' et aux CEE. Recommandation : signer.",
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
		expertVerdict:
			"Devis de dépannage correct pour une intervention ponctuelle. Le prix est dans la norme parisienne. Attention : le délai de rétractation de 14 jours n'est pas mentionné, ce qui est obligatoire même pour une réparation. Recommandation : acceptable, demander ajout de la mention légale.",
		priceFeeling: "COHERENT",
		materialQuality: "CORRECTE",
		strengths: [
			"Entreprise vérifiée et active.",
			"Délai d'intervention sous 24h clairement indiqué.",
			"Forfait déplacement séparé et transparent.",
		],
		redFlags: [],
		missingItems: [
			"Délai de rétractation 14 jours non mentionné.",
			"Assurance décennale absente (recommandée même pour dépannage).",
		],
	},
];

export async function mockGenerateFinalAnalysisAndReport({
	quoteAnalysis,
}: {
	quoteAnalysis: any;
}): Promise<{
	result: any;
	fullPromptCapture: { system: string; user: string };
}> {
	// Simule le délai GPT (~3-5s)
	await new Promise((resolve) =>
		setTimeout(resolve, 10000 + Math.random() * 2000),
	);

	// Essaie de matcher un cas cohérent avec l'intent
	const isReparation = quoteAnalysis?.classification?.intent === "REPARATION";
	const pool = isReparation
		? MOCK_FINAL_RESULTS.filter((_, i) => i === 3)
		: MOCK_FINAL_RESULTS.filter((_, i) => i !== 3);

	const randomIndex = Math.floor(Math.random() * pool.length);
	const mockResult = pool[randomIndex]!;

	return {
		result: {
			...quoteAnalysis,
			titre: mockResult.titre,
			expertAnalysis: {
				globalScore: mockResult.globalScore,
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
