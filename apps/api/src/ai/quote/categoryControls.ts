/**
 * Contrôles supplémentaires pour enrichir l'analyse de devis par catégorie
 * Avant export PDF final
 */

// ============================================
// CATÉGORIE: BÂTIMENT / RÉNOVATION
// ============================================
export const BUILDING_CONTROLS = {
	rge: {
		label: "Certification RGE",
		description: "Reconnu Garant de l'Environnement",
		obligatoire: true,
		impact: "Éligibilité aux aides (MaPrimeRénov', CEE, éco-PTZ)",
	},
	assuranceDecennale: {
		label: "Assurance Décennale",
		description: "Couverture légale 10 ans minimum",
		obligatoire: true,
		impact: "Protection juridique du client",
	},
	garantieFinanciere: {
		label: "Garantie Financière",
		description: "Garantie de fin de chantier",
		obligatoire: false,
		impact: "Sécurité en cas de faillite",
	},
	certificatConformite: {
		label: "Certificat de Conformité",
		description: "Norme NF ou certification équivalente",
		obligatoire: false,
		impact: "Qualité des matériaux",
	},
	performanceThermique: {
		label: "Performance Thermique (Rt 2012)",
		description: "Attestation conformité thermique",
		obligatoire: false,
		impact: "Respect normes énergétiques",
	},
	detaiAssuranceIncendie: {
		label: "Assurance Incendie Matériaux",
		description: "Responsabilité civile matériaux",
		obligatoire: false,
		impact: "Protection stockage sur site",
	},
};

// ============================================
// CATÉGORIE: JARDINAGE / EXTÉRIEUR
// ============================================
export const GARDEN_CONTROLS = {
	rge: {
		label: "Certification RGE (Optionnel)",
		description: "Pour aménagements éligibles (panneaux solaires, etc)",
		obligatoire: false,
		impact: "Aides possibles si applicable",
	},
	assuranceResponsabiliteCivile: {
		label: "Assurance Responsabilité Civile",
		description: "RC professionnelle - dégâts matériels/corporels",
		obligatoire: true,
		impact: "Protection légale obligatoire",
	},
	certificationPaysagiste: {
		label: "Certification Paysagiste",
		description: "FNPNL ou équivalent",
		obligatoire: false,
		impact: "Expertise en aménagement",
	},
	garantieVegetaux: {
		label: "Garantie sur Végétaux",
		description: "Période d'adaptation (6-24 mois)",
		obligatoire: false,
		impact: "Reprise si mort du végétal",
	},
	conformiteAccessibilite: {
		label: "Conformité Accessibilité",
		description: "Respect normes PMR si applicable",
		obligatoire: false,
		impact: "Accessibilité conforme loi handicap",
	},
	normesPiscine: {
		label: "Normes Piscine (NF P90-307)",
		description: "Si piscine: sécurité/barrière",
		obligatoire: false,
		impact: "Sécurité et conformité légale",
	},
};

// ============================================
// CATÉGORIE: AUTOMOBILE
// ============================================
export const AUTO_CONTROLS = {
	certificationMecanicien: {
		label: "Certification/Qualification Mécanicien",
		description: "Formation reconnue (CAP, BTS auto, etc)",
		obligatoire: true,
		impact: "Compétence technique garantie",
	},
	assuranceResponsabiliteCivile: {
		label: "Assurance Responsabilité Civile",
		description: "RC automobile - dégâts véhicule",
		obligatoire: true,
		impact: "Couverture légale obligatoire",
	},
	agrement: {
		label: "Agrément Constructeur",
		description: "Pour travaux sous garantie (VAG, BMW, etc)",
		obligatoire: false,
		impact: "Garantie constructeur maintenue",
	},
	garantiePieces: {
		label: "Garantie sur Pièces",
		description: "Durée min 12-24 mois",
		obligatoire: false,
		impact: "Protection usure prématurée",
	},
	garantieMainOeuvre: {
		label: "Garantie Main d'Œuvre",
		description: "Couverture défauts façonnage (6-12 mois)",
		obligatoire: false,
		impact: "Remise en conformité gratuite",
	},
	conformiteEmissions: {
		label: "Conformité Émissions (Euro 6)",
		description: "Pour moteur neuf: certification norme Euro",
		obligatoire: false,
		impact: "Respect normes environnementales",
	},
	justificatifPieces: {
		label: "Justificatif Traçabilité Pièces",
		description: "Factures fournisseur + n° série pièces",
		obligatoire: false,
		impact: "Authentification (anti-contrefaçon)",
	},
};

// ============================================
// CATÉGORIE: IT / DIGITAL
// ============================================
export const IT_CONTROLS = {
	assuranceResponsabiliteCivile: {
		label: "Assurance Responsabilité Civile Professionnelle",
		description: "Couverture cyber-risques",
		obligatoire: true,
		impact: "Protection données client",
	},
	certificationSecurite: {
		label: "Certification Sécurité",
		description: "ISO 27001, ISO 9001, RGPD compliance",
		obligatoire: false,
		impact: "Conformité données sensibles",
	},
	slaGarantie: {
		label: "SLA (Service Level Agreement)",
		description: "Disponibilité garantie %, temps réponse support",
		obligatoire: false,
		impact: "Engagement de performance",
	},
	supportMaintenance: {
		label: "Maintenance & Support",
		description: "Durée min: 6-12 mois après livraison",
		obligatoire: false,
		impact: "Prise en charge bugs/corrections",
	},
	sauvegardeDonnees: {
		label: "Plan Sauvegarde Données",
		description: "Backup automatique, récupération D/R",
		obligatoire: false,
		impact: "Protection contre perte données",
	},
	conformiteRGPD: {
		label: "Conformité RGPD",
		description: "DPA (Data Processing Agreement) si données perso",
		obligatoire: false,
		impact: "Légalité traitement données",
	},
	documentationTechnique: {
		label: "Documentation Technique",
		description: "Specs, API docs, guide utilisateur",
		obligatoire: false,
		impact: "Maintenabilité du projet",
	},
	transfertPropriaete: {
		label: "Transfert de Propriété Intellectuelle",
		description: "Clause PI: code source, droits d'auteur",
		obligatoire: false,
		impact: "Propriété du livrablé garantie",
	},
};

// ============================================
// MAP PAR CATÉGORIE
// ============================================
export const CATEGORY_CONTROLS = {
	building: BUILDING_CONTROLS,
	garden: GARDEN_CONTROLS,
	auto: AUTO_CONTROLS,
	it: IT_CONTROLS,
};

// ============================================
// HELPER: RÉCUPÉRER CONTRÔLES D'UNE CATÉGORIE
// ============================================
export function getControlsForCategory(category: string) {
	return (CATEGORY_CONTROLS as any)[category] || {};
}

// ============================================
// HELPER: VÉRIFIER SI CONTRÔLE MANQUANT (ALERTE)
// ============================================
export function getMissingControls(
	category: string,
	extractedData: Record<string, any>,
) {
	const controls = getControlsForCategory(category);
	const missing: Array<{
		control: string;
		label: string;
		obligatoire: boolean;
		impact: string;
	}> = [];

	Object.entries(controls).forEach(([key, control]: any) => {
		// Vérifier si la donnée extraite contient ce contrôle
		const hasControl =
			extractedData[key] ||
			extractedData.garanties?.toLowerCase().includes(key) ||
			extractedData.missingLegalFields?.includes(key) === false;

		if (!hasControl && control.obligatoire) {
			missing.push({
				control: key,
				label: control.label,
				obligatoire: true,
				impact: control.impact,
			});
		}
	});

	return missing;
}

// ============================================
// HELPER: ENRICHIR DONNÉES AVEC CONTRÔLES
// ============================================
export function enrichAnalysisWithControls(analysis: any, category: string) {
	const controls = getControlsForCategory(category);
	const missing = getMissingControls(category, analysis.extraction || {});

	return {
		...analysis,
		categoryControls: {
			available: controls,
			missing,
			totalRequired: Object.values(controls).filter((c: any) => c.obligatoire)
				.length,
			missingRequired: missing.filter((m) => m.obligatoire).length,
			completeness: Math.max(
				0,
				100 -
					(missing.filter((m) => m.obligatoire).length /
						Object.values(controls).filter((c: any) => c.obligatoire).length) *
						100,
			),
		},
	};
}

// ============================================
// HELPER: GÉNÉRER ALERTES POUR PDF
// ============================================
export function generateControlAlerts(analysis: any, category: string) {
	const { categoryControls } = analysis;

	if (!categoryControls) return [];

	const alerts: Array<{
		type: "missing_required" | "missing_optional";
		control: string;
		label: string;
		impact: string;
		severity: "haute" | "moyenne" | "faible";
	}> = [];

	categoryControls.missing.forEach((missing: any) => {
		alerts.push({
			type: missing.obligatoire ? "missing_required" : "missing_optional",
			control: missing.control,
			label: missing.label,
			impact: missing.impact,
			severity: missing.obligatoire ? "haute" : "moyenne",
		});
	});

	return alerts;
}
