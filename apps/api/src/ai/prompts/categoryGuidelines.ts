import type { ProjectCategory } from "@deviscope/shared";

export const categoryGuidelines = {
	building: `
🏗️ SPÉCIFICITÉS BÂTIMENT :
- Assurance décennale OBLIGATOIRE (vérifier n° police + validité)
- Normes à vérifier : RT2012, RE2020, DTU si applicable
- Détailler main d'œuvre vs matériaux
- Vérifier mention dépose, évacuation déchets, nettoyage
- Attestation Qualibat si pertinent
`,
	auto: `
🚗 SPÉCIFICITÉS AUTOMOBILE :
- Pièces d'origine vs adaptables (impact garantie)
- Temps de main d'œuvre cohérent avec barème constructeur
- Garantie pièces + main d'œuvre (durée et conditions)
- Mention contrôle technique si applicable
`,
	health: `
🦷 SPÉCIFICITÉS SANTÉ :
- Devis détaillé OBLIGATOIRE avant tout acte (loi)
- Remboursement Sécu + mutuelle si mentionné
- Matériel certifié CE médical
- Possibilité tiers payant ?
`,
	garden: `
🌳 SPÉCIFICITÉS JARDIN / PAYSAGISME :
- Garantie végétaux (généralement 1 an)
- Évacuation déchets verts incluse ?
- Entretien post-intervention prévu ?
- Respect normes environnementales locales
`,
	it: `
💻 SPÉCIFICITÉS INFORMATIQUE :
- Licences (propriétaire vs opensource, durée)
- SLA : temps de réponse, disponibilité garantie
- Maintenance et support inclus (durée, modalités)
- Sauvegardes, sécurité, RGPD si applicable
`,
};

export function getCategorySpecificGuidelines(category: ProjectCategory) {
	return (
		categoryGuidelines[category as keyof typeof categoryGuidelines] ||
		`
📦 ANALYSE GÉNÉRIQUE :
- Vérifier conformité légale du devis
- Cohérence prix/prestations
- Clarté des conditions
`
	);
}
