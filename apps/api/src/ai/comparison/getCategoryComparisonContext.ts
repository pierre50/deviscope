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
- RGE certifié (pour aides énergétiques)
- Santé légale OK (vérifier BODACC - pas de procédures)
`,
		auto: `
🚗 CRITÈRES AUTO/MOTO :
- Pièces origine vs adaptables (impact garantie constructeur)
- Temps de main d'œuvre cohérent avec barème
- Garantie pièces minimum 1 an
- Mention contrôle technique si applicable
- Santé légale OK (BODACC)
`,
		garden: `
🌳 CRITÈRES JARDIN/PAYSAGISME :
- Garantie végétaux (généralement 1 an)
- Évacuation déchets verts incluse ou non
- Entretien post-intervention
- Délais selon saisons de plantation
- Santé légale OK (BODACC)
`,
		it: `
💻 CRITÈRES INFORMATIQUE :
- Type de licences (perpétuelle vs abonnement)
- SLA : temps de réponse, disponibilité
- Maintenance et support (durée, modalités)
- Garantie matériel (3-5 ans standard)
- Sauvegardes, sécurité, RGPD
- Santé légale OK (BODACC)
`,
	};

	return contexts[category];
}
