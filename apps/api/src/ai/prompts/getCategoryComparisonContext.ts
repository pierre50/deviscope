import type { ProjectCategory } from "@deviscope/shared";

export function getCategoryComparisonContext(
	category: ProjectCategory,
): string {
	const contexts: Record<ProjectCategory, string> = {
		building: `
🏗️ CRITÈRES BÂTIMENT :
- Assurance décennale OBLIGATOIRE
- Mentions légales : SIRET, RCS, TVA
- Délai de rétractation 14 jours (consommateur)
- Garantie de parfait achèvement (1 an)
- Détail métré et fournitures
`,
		auto: `
🚗 CRITÈRES AUTO/MOTO :
- Pièces origine vs adaptables (impact garantie constructeur)
- Temps de main d'œuvre cohérent avec barème
- Garantie pièces minimum 1 an
- Mention contrôle technique si applicable
`,
		health: `
🦷 CRITÈRES SANTÉ :
- Devis détaillé OBLIGATOIRE par la loi
- Base Sécurité Sociale si applicable
- Matériel certifié CE médical
- Garantie prothèse minimum 2 ans
- Délai de rétractation 7 jours si > 1500 €
`,
		garden: `
🌳 CRITÈRES JARDIN/PAYSAGISME :
- Garantie végétaux (généralement 1 an)
- Évacuation déchets verts incluse ou non
- Entretien post-intervention
- Délais selon saisons de plantation
`,
		it: `
💻 CRITÈRES INFORMATIQUE :
- Type de licences (perpétuelle vs abonnement)
- SLA : temps de réponse, disponibilité
- Maintenance et support (durée, modalités)
- Garantie matériel (3-5 ans standard)
- Sauvegardes, sécurité, RGPD
`,
		other: `
🔧 CRITÈRES GÉNÉRAUX :
- Assurance RC professionnelle
- Mentions légales (SIRET, TVA)
- Garantie sur prestation
- Conditions de paiement claires
- Délais d'intervention précis
`,
	};

	return contexts[category] || contexts.other;
}
