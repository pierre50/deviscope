import { BUILDING_CONTROLS } from "@deviscope/shared";
import type { QuoteAnalysisProps } from "../QuoteAnalysisDetail.types";

/**
 * Cas critique : Entreprise récente sans certifications
 */
export const buildingCaseCritical: QuoteAnalysisProps = {
	analysis: {
		groupId: "BUILDING_CRITICAL_001",
		data: {
			rawExtraction: {
				entreprise: "EcoBat 2025",
				siret: "72567890100014",
				totalHt: 15200,
				totalTtc: 18240,
				adresse: "9 rue Pasteur, 34000 Montpellier",
				email: "contact@ecobat2025.fr",
				telephone: "04 67 45 23 10",
				dateDevis: "2026-02-05",
				numeroDevis: "EB-998",
				delaiExecution: "4 semaines",
				conditionsPaiement: "50% acompte, 50% à la réception",
				garanties: "Garantie pièces 2 ans",
				postes: [
					{
						label: "Isolation thermique par l'intérieur (100m²)",
						quantite: 100,
						prixUnitaireHt: 45,
						totalHt: 4500,
						totalTtc: 5400,
					},
					{
						label: "Cloisons de doublage (50m)",
						quantite: 50,
						prixUnitaireHt: 120,
						totalHt: 6000,
						totalTtc: 7200,
					},
					{
						label: "Travaux de finition et peinture",
						quantite: 1,
						prixUnitaireHt: 4700,
						totalHt: 4700,
						totalTtc: 5640,
					},
				],
			},
			legalAudit: {
				healthStatus: "CRITICAL",
				siretValid: true,
				siretMessage: "SIRET actif et valide",
				companyName: "EcoBat 2025 SARL",
				address: "9 rue Pasteur, 34000 Montpellier",
				activityCode: "4120B - Construction de maisons individuelles",
				creationDate: "2024-02-10",
				isClosed: false,
				lastProcedureType: "Redressement judiciaire",
				historique: [
					{
						type: "Redressement judiciaire",
						date: "2024-12-15",
						daysAgo: 52,
					},
					{
						type: "Mise en demeure URSSAF",
						date: "2024-11-20",
						daysAgo: 77,
					},
					{
						type: "Modification de capital",
						date: "2024-09-10",
						daysAgo: 148,
					},
				],
				insuranceMention: false,
				isRge: false,
				rgeMessage: "Certification RGE expirée le 15/12/2024",
				certifications: [
					{
						qualification: "Qualibat RGE Rénovation Thermique",
						organisme: "Qualibat",
						dateDebut: "2021-06-15",
						dateFin: "2024-12-15",
					},
				],
				missingLegalFields: [
					"Assurance Décennale",
					"Numéro de garantie financière",
					"Certificat de conformité",
				],
			},
			technicalAnalysis: {
				materialQuality: "Non spécifiée",
				priceFeeling: "Élevé (+18% vs marché)",
				visualSummary:
					"Pose standard, isolation conventionnelle, finitions basiques.",
				strengths: [
					"Devis détaillé avec postes distincts",
					"Délai d'exécution défini (4 semaines)",
				],
				redFlags: [
					"Matériaux non identifiés par marque",
					"Épaisseur d'isolation non mentionnée",
					"Pas de référence de performance (λ, R)",
					"Méthode de pose non détaillée",
					"Pas de garantie thermique",
				],
				missingItems: [
					"Marques et références matériaux",
					"Résistance thermique (m².K/W)",
					"Épaisseurs précises",
					"Normes de pose appliquées",
					"Procédures de contrôle qualité",
				],
			},
			categoryControls: {
				category: "building",
				availableControls: BUILDING_CONTROLS,
				detected: {
					rge: false,
					assuranceDecennale: false,
					garantieFinanciere: false,
					certificatConformite: false,
					performanceThermique: false,
					assuranceIncendie: false,
				},
				missing: [
					{ label: "Certification RGE", obligatoire: true },
					{ label: "Assurance Décennale", obligatoire: true },
					{ label: "Garantie Financière", obligatoire: true },
					{ label: "Certificat de Conformité", obligatoire: false },
					{ label: "Performance Thermique (RT 2012)", obligatoire: false },
					{ label: "Assurance Incendie Matériaux", obligatoire: false },
				],
			},
			verdict: {
				globalScore: 15,
				expertVerdict:
					"🚫 FORTEMENT DÉCONSEILLÉ - Risques multiples et graves : (1) Certification RGE expirée (inéligibilité aux aides), (2) Absence d'assurance décennale (perte financière en cas de défaut), (3) Redressement judiciaire en cours (risque de non-finalisation des travaux), (4) Mise en demeure URSSAF (problèmes de trésorerie). Recommandation : REFUSER immédiatement et chercher une entreprise établie.",
			},
		},
	},
};

/**
 * Cas bon : Entreprise établie avec toutes les certifications
 */
export const buildingCaseGood: QuoteAnalysisProps = {
	analysis: {
		groupId: "BUILDING_GOOD_001",
		data: {
			rawExtraction: {
				entreprise: "Rénovation Durable SARL",
				siret: "45123456789012",
				totalHt: 13500,
				totalTtc: 16200,
				adresse: "15 avenue de la République, 75010 Paris",
				email: "devis@renovationdurable.fr",
				telephone: "01 48 02 45 67",
				dateDevis: "2026-02-10",
				numeroDevis: "RD-2026-0542",
				delaiExecution: "3 semaines",
				conditionsPaiement: "30% acompte, 70% à la réception",
				garanties: "Garantie 10 ans - Assurance décennale inclusive",
				postes: [
					{
						label:
							"Isolation thermique par l'intérieur (100m²) - Laine minérale ISOVER λ=0.035",
						quantite: 100,
						prixUnitaireHt: 38,
						totalHt: 3800,
						totalTtc: 4560,
					},
					{
						label: "Ossature métallique galvanisée et cloisons de doublage",
						quantite: 1,
						prixUnitaireHt: 5200,
						totalHt: 5200,
						totalTtc: 6240,
					},
					{
						label:
							"Finition : peinture acrylique Dulux (2 couches) et revêtement tissu",
						quantite: 1,
						prixUnitaireHt: 4500,
						totalHt: 4500,
						totalTtc: 5400,
					},
				],
			},
			legalAudit: {
				healthStatus: "OK",
				siretValid: true,
				siretMessage: "SIRET actif et régularisé",
				companyName: "Rénovation Durable SARL",
				address: "15 avenue de la République, 75010 Paris",
				activityCode: "4120A - Construction de bâtiments résidentiels",
				creationDate: "2015-04-22",
				isClosed: false,
				lastProcedureType: "Aucune procédure détectée",
				historique: [],
				insuranceMention: true,
				isRge: true,
				rgeMessage: "Certification RGE valide jusqu'au 20/03/2027",
				certifications: [
					{
						qualification: "Qualibat RGE Rénovation Thermique",
						organisme: "Qualibat",
						dateDebut: "2020-03-21",
						dateFin: "2027-03-20",
					},
					{
						qualification: "QualiPAC - Pompes à chaleur",
						organisme: "Qualibat",
						dateDebut: "2021-06-15",
						dateFin: "2026-06-14",
					},
				],
				missingLegalFields: [],
			},
			technicalAnalysis: {
				materialQuality: "Excellente - Matériaux de marque NF",
				priceFeeling: "Compétitif (-5% vs marché)",
				visualSummary:
					"ISOVER λ=0.035 (R=2.85 pour 10cm), ossature inox, finitions premium.",
				strengths: [
					"Matériaux certifiés NF et marquage CE",
					"Conductivité thermique spécifiée (λ=0.035)",
					"Résistance thermique calculée (R=2.85 m².K/W)",
					"Finitions de qualité (peinture + tissu)",
					"Ossature galvanisée (durabilité accrue)",
					"Détails techniques complets",
				],
				redFlags: [],
				missingItems: [],
			},
			categoryControls: {
				category: "building",
				availableControls: BUILDING_CONTROLS,
				detected: {
					rge: true,
					assuranceDecennale: true,
					garantieFinanciere: true,
					certificatConformite: true,
					performanceThermique: true,
					assuranceIncendie: true,
				},
				missing: [],
			},
			verdict: {
				globalScore: 87,
				expertVerdict:
					"✅ VIVEMENT RECOMMANDÉ - Devis de très bonne qualité. Entreprise RGE depuis 2015, certifications valides jusqu'en 2027. Matériaux de marque avec performances thermiques documentées. Assurance décennale garantie. Conditions claires et équilibrées. Éligible intégralement aux aides MaPrimeRénov' et CEE.",
			},
		},
	},
};

/**
 * Cas moyen : Entreprise correcte mais sans RGE
 */
export const buildingCaseAverage: QuoteAnalysisProps = {
	analysis: {
		groupId: "BUILDING_AVERAGE_001",
		data: {
			rawExtraction: {
				entreprise: "Travaux Généraux Maison+",
				siret: "82456789012345",
				totalHt: 12800,
				totalTtc: 15360,
				adresse: "42 rue de la Paix, 69000 Lyon",
				email: "devis@maisonplus.fr",
				telephone: "04 72 35 48 90",
				dateDevis: "2026-02-08",
				numeroDevis: "MP-2026-1205",
				delaiExecution: "5 semaines",
				conditionsPaiement: "40% acompte, 60% à la réception",
				garanties: "Garantie constructeur 5 ans",
				postes: [
					{
						label: "Isolation thermique par l'intérieur (100m²) - Laine roche",
						quantite: 100,
						prixUnitaireHt: 40,
						totalHt: 4000,
						totalTtc: 4800,
					},
					{
						label: "Fourniture et pose de cloisons de doublage",
						quantite: 1,
						prixUnitaireHt: 5300,
						totalHt: 5300,
						totalTtc: 6360,
					},
					{
						label: "Travaux de finition et peinture",
						quantite: 1,
						prixUnitaireHt: 3500,
						totalHt: 3500,
						totalTtc: 4200,
					},
				],
			},
			legalAudit: {
				healthStatus: "OK",
				siretValid: true,
				siretMessage: "SIRET actif",
				companyName: "Travaux Généraux Maison+ EURL",
				address: "42 rue de la Paix, 69000 Lyon",
				activityCode: "4399C - Travaux de construction spécialisés",
				creationDate: "2012-11-05",
				isClosed: false,
				lastProcedureType: "Aucune procédure détectée",
				historique: [],
				insuranceMention: true,
				isRge: false,
				rgeMessage: "Non certifiée RGE",
				certifications: [],
				missingLegalFields: ["Certification RGE"],
			},
			technicalAnalysis: {
				materialQuality: "Correcte - Matériaux standard",
				priceFeeling: "Correct (+2% vs marché)",
				visualSummary:
					"Laine roche générique, pose classique, finitions standard.",
				strengths: [
					"Matériaux courants et éprouvés",
					"Postes bien distincts et lisibles",
					"Type d'isolation mentionné (laine roche)",
				],
				redFlags: [
					"Conductivité thermique non spécifiée",
					"Épaisseur de l'isolation non précisée",
					"Résistance thermique non calculée",
					"Marque du matériau inconnue",
					"Finitions génériques (peinture standard)",
				],
				missingItems: [
					"Marque et référence de l'isolation",
					"Conductivité thermique (λ)",
					"Résistance thermique (R)",
					"Épaisseur exacte",
					"Norme de pose (NF DTU)",
				],
			},
			categoryControls: {
				category: "building",
				availableControls: BUILDING_CONTROLS,
				detected: {
					rge: false,
					assuranceDecennale: true,
					garantieFinanciere: false,
					certificatConformite: false,
					performanceThermique: false,
					assuranceIncendie: false,
				},
				missing: [
					{ label: "Certification RGE", obligatoire: true },
					{ label: "Garantie Financière", obligatoire: false },
					{ label: "Certificat de Conformité", obligatoire: false },
					{ label: "Performance Thermique (RT 2012)", obligatoire: false },
					{ label: "Assurance Incendie Matériaux", obligatoire: false },
				],
			},
			verdict: {
				globalScore: 64,
				expertVerdict:
					"⚠️ À CLARIFIER - Entreprise établie (13 ans) sans problèmes légaux. Cependant : absence de certification RGE = (1) Inéligibilité aux aides MaPrimeRénov' & CEE (perte ~€3000-5000), (2) Impossibilité de justifier la conformité RT 2012. Avant de signer : demandez pourquoi pas de RGE et si elle peut l'obtenir rapidement. Sinon, cherchez une entreprise RGE.",
			},
		},
	},
};
