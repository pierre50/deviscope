import type { AnalysisComparisonData } from "../ComparisonDetail.types";

/**
 * SCENARIO 1 : Le "mauvais" - Un bon devis vs un mauvais
 * Idéal pour montrer que l'IA détecte les problèmes
 */
export const SCENARIO_1_GOOD_VS_BAD: AnalysisComparisonData = {
	syntheseExecutive:
		"Analyse comparative révélant un écart de prix de 68% avec des implications majeures sur la qualité et la conformité. BuildRight Rénovation se distingue par son prix compétitif, sa certification RGE et sa couverture d'assurance complète. En revanche, ProTravaux Rapides soulève des préoccupations sérieuses : absence d'assurance décennale, RGE expiré, et surcoût significatif. Recommandation : privilégier BuildRight Rénovation.",

	nextSteps: [
		"Contacter BuildRight Rénovation pour confirmation des délais",
		"Vérifier les références clients et travaux précédents",
		"Demander le calendrier détaillé d'exécution",
	],

	classementFinal: [
		{
			rang: 1,
			note: 8.2,
			devis: "BuildRight Rénovation",
			justification:
				"Devis classé premier : certification RGE valide, assurance décennale présente, prix compétitif, délais clairs. L'entreprise affiche une excellente conformité légale et une transparence maximale sur les matériaux.",
		},
		{
			rang: 2,
			note: 3.8,
			devis: "ProTravaux Rapides",
			justification:
				"⚠️ ATTENTION : Plusieurs manques légaux critiques. RGE expiré (perte d'éligibilité aux aides), assurance décennale manquante (risque financier), prix 68% plus élevé sans justification claire. Déconseillé.",
		},
	],

	alertesCritiques: [
		{
			type: "prix_anormal",
			gravite: "haute",
			description:
				"Écart de prix de 68% détecté sans justification proportionnelle.",
			devisConcerne: "ProTravaux Rapides",
			montantImpacte: "2 840 €",
			recommandation:
				"Vérifier la cohérence des prestations ou demander un devis révisé.",
		},
		{
			type: "assurance_manquante",
			gravite: "haute",
			description: "Assurance décennale non mentionnée.",
			devisConcerne: "ProTravaux Rapides",
			recommandation:
				"Exiger une couverture d'assurance avant signature. C'est obligatoire par la loi.",
		},
		{
			type: "rge_invalide",
			gravite: "haute",
			description: "Certification RGE expirée depuis 4 mois.",
			devisConcerne: "ProTravaux Rapides",
			recommandation:
				"Vous perdrez l'accès à MaPrimeRénov', CEE et éco-PTZ. Non viable.",
		},
	],

	analyseParDevis: [
		{
			devisId: "Devis A",
			entreprise: "BuildRight Rénovation",
			totalHt: 3_850.0,
			totalTtc: 4_162.0,
			noteGlobale: 8.2,
			conformite: {
				delais: true,
				garanties: true,
				assurances: true,
				mentionsLegales: true,
			},
			pointsForts: [
				"RGE certifié (valide jusqu'2027)",
				"Assurance décennale complète",
				"Garantie 10 ans matériaux + main d'œuvre",
				"Devis détaillé avec métrés précis",
				"Délai d'exécution clairement défini (3 semaines)",
				"Frais de nettoyage inclus",
			],
			pointsFaibles: [
				"Pas de détail sur marque peinture",
				"Pas de visuel 3D proposé",
			],
		},
		{
			devisId: "Devis B",
			entreprise: "ProTravaux Rapides",
			totalHt: 5_240.0,
			totalTtc: 6_002.0,
			noteGlobale: 3.8,
			conformite: {
				delais: false,
				garanties: false,
				assurances: false,
				mentionsLegales: false,
			},
			pointsForts: [
				"Matériaux mentionnés (basiques)",
				"Délai court annoncé (2 semaines)",
			],
			pointsFaibles: [
				"❌ Assurance décennale manquante",
				"❌ RGE expiré (août 2024)",
				"❌ Pas de mention de garantie",
				"Conditions de paiement imprécises",
				"Pas de détail sur la main d'œuvre",
				"Frais de déplacement non inclus",
				"Références clients non disponibles",
			],
		},
	],

	tableauComparatif: [
		{
			poste: "Peinture murale (120 m²)",
			ecartMax: "0%",
			buildRight: "1 200 €",
			proTravaux: "1 800 € ⚠️",
		},
		{
			poste: "Préparation support + enduit",
			ecartMax: "15%",
			buildRight: "800 €",
			proTravaux: "920 € ⚠️",
		},
		{
			poste: "Main d'œuvre (estimée)",
			ecartMax: "42%",
			buildRight: "1 200 €",
			proTravaux: "1 700 € ⚠️",
		},
		{
			poste: "Nettoyage + évacuation",
			ecartMax: "0%",
			buildRight: "400 € ✅",
			proTravaux: "N/A",
		},
		{
			poste: "💰 TOTAL TTC",
			alerte: "Écart significatif détecté",
			ecartMax: "68% ⚠️",
			buildRight: "4 162 €",
			proTravaux: "6 002 €",
		},
	],

	recommandationFinale: {
		devisRecommande: "BuildRight Rénovation",
		raisons: [
			"Prix 40% plus bas pour prestations équivalentes ou supérieures",
			"Certification RGE valide → accès à toutes les aides financières",
			"Assurance décennale présente → protection juridique complète",
			"Garantie étendue 10 ans vs rien chez concurrent",
			"Transparence totale sur les matériaux et méthodes",
		],
		conditions: [
			"Confirmer la disponibilité pour la date souhaitée",
			"Vérifier les références de 2-3 chantiers récents",
			"Clarifier le mode de paiement (acompte + solde)",
		],
		alternatives:
			"Aucune autre alternative viable détectée dans cette analyse.",
	},
};

/**
 * SCENARIO 2 : L'intermédiaire - Deux bons devis, choix nuancé
 * Montre que ce n'est pas toujours blanc/noir
 */
export const SCENARIO_2_BOTH_GOOD: AnalysisComparisonData = {
	syntheseExecutive:
		"Les deux devis offrent une très bonne qualité avec une différence de prix modérée (18%). AquellaDesign se distingue par un prix compétitif et une certification RGE, tandis que LuxeReno propose une garantie étendue et des finitions premium. Le choix dépend de vos priorités : budget vs prestige.",

	nextSteps: [
		"Demander des photos de chantiers antérieurs",
		"Comparer les références clients",
		"Vérifier les délais d'exécution finaux",
	],

	classementFinal: [
		{
			rang: 1,
			note: 8.7,
			devis: "AquellaDesign",
			justification:
				"Premier choix : meilleur rapport qualité-prix, RGE certifié, assurance complète, délais rapides. Excellent pour un budget maîtrisé sans sacrifier la qualité.",
		},
		{
			rang: 2,
			note: 8.1,
			devis: "LuxeReno",
			justification:
				"Très bon devis : finitions premium, garantie 15 ans, assurance étendue. Plus coûteux mais recommandé si budget flexibilité. Excellent si priorité = durabilité maximale.",
		},
	],

	alertesCritiques: [
		{
			type: "info",
			gravite: "basse",
			description:
				"Écart de prix modéré (18%) expliqué par différences de finitions.",
			devisConcerne: "Différence LuxeReno vs AquellaDesign",
			recommandation:
				"Les deux sont viables. Le choix est une question de budget et d'attentes.",
		},
	],

	analyseParDevis: [
		{
			devisId: "Devis A",
			entreprise: "AquellaDesign",
			totalHt: 4_250.0,
			totalTtc: 4_635.0,
			noteGlobale: 8.7,
			conformite: {
				delais: true,
				garanties: true,
				assurances: true,
				mentionsLegales: true,
			},
			pointsForts: [
				"RGE certifié valide",
				"Assurance décennale complète",
				"Finitions standard de qualité",
				"Délai court (2.5 semaines)",
				"Transparence totale",
				"Garantie 5 ans matériaux",
			],
			pointsFaibles: [
				"Finitions moins luxe que concurrent",
				"Garantie plus courte (5 vs 15 ans)",
			],
		},
		{
			devisId: "Devis B",
			entreprise: "LuxeReno",
			totalHt: 5_040.0,
			totalTtc: 5_484.0,
			noteGlobale: 8.1,
			conformite: {
				delais: true,
				garanties: true,
				assurances: true,
				mentionsLegales: true,
			},
			pointsForts: [
				"Finitions haut de gamme (peintures premium)",
				"RGE certifié",
				"Assurance décennale étendue",
				"Garantie 15 ans matériaux + main d'œuvre",
				"Équipe spécialisée en finitions",
				"Visuel 3D inclus",
			],
			pointsFaibles: ["Délai plus long (4 semaines)", "Prix 18% plus élevé"],
		},
	],

	tableauComparatif: [
		{
			poste: "Peinture (type)",
			ecartMax: "0%",
			aquella: "Standard Dulux",
			luxe: "Premium Farrow & Ball ⭐",
		},
		{
			poste: "Préparation support",
			ecartMax: "8%",
			aquella: "850 €",
			luxe: "920 €",
		},
		{
			poste: "Main d'œuvre",
			ecartMax: "12%",
			aquella: "1 400 €",
			luxe: "1 570 €",
		},
		{
			poste: "Garantie matériaux",
			ecartMax: "0%",
			aquella: "5 ans",
			luxe: "15 ans ⭐",
		},
		{
			poste: "💰 TOTAL TTC",
			alerte: "Écart modéré, explicable",
			ecartMax: "18%",
			aquella: "4 635 €",
			luxe: "5 484 €",
		},
	],

	recommandationFinale: {
		devisRecommande:
			"AquellaDesign (meilleur rapport Q/P) ou LuxeReno (si budget extensible)",
		raisons: [
			"AquellaDesign : prix compétitif, qualité certifiée, délai court",
			"LuxeReno : finitions premium, garantie longue, prestige accru",
			"Les deux offrent conformité légale totale",
			"Les deux ont certifications RGE et assurances",
		],
		conditions: [
			"Choisir AquellaDesign si priorité = budget maîtrisé",
			"Choisir LuxeReno si priorité = durabilité maximale ou prestige",
		],
		alternatives:
			"Pas d'alternative meilleure identifiée. Le choix est stratégique selon vos priorités.",
	},
};

/**
 * SCENARIO 3 : Le cas où tous les devis sont mauvais
 * Montre "attendez, y'a pas de bon choix ici, allez chercher ailleurs"
 */
export const SCENARIO_3_ALL_BAD: AnalysisComparisonData = {
	syntheseExecutive:
		"⚠️ AUCUN DES DEVIS N'EST SATISFAISANT. Les trois présentent des carences légales critiques : assurances manquantes, RGE invalides, prix anormalement élevés. Recommandation : REFUSER ces trois devis et relancer un appel d'offres auprès d'entreprises établies.",

	nextSteps: [
		"Refuser les trois devis",
		"Relancer un appel d'offres auprès de 3-4 entreprises nouvelles",
		"Prioriser les entreprises avec RGE valide et assurance décennale",
		"Vérifier les avis clients avant de relancer",
	],

	classementFinal: [
		{
			rang: 1,
			note: 4.2,
			devis: "FastBuild Pro",
			justification:
				"Le moins mauvais des trois. Assurance présente mais garantie insuffisante. RGE expiré. Prix questionnable. Non recommandé mais légèrement meilleur que les autres.",
		},
		{
			rang: 2,
			note: 2.9,
			devis: "EconomyWorks",
			justification:
				"Problèmes majeurs : assurance manquante, pas de détails sur qualité matériaux, prix anormalement bas (suspicion de travail non déclaré ?). Risque élevé.",
		},
		{
			rang: 3,
			note: 1.8,
			devis: "QuickFix Renovation",
			justification:
				"À PROSCRIRE : aucune assurance, aucune certification, prix élevé malgré prestations minimalistes. Tous les signaux d'alerte sont au rouge.",
		},
	],

	alertesCritiques: [
		{
			type: "assurance_manquante",
			gravite: "haute",
			description: "Assurance décennale manquante ou insuffisante.",
			devisConcerne: "EconomyWorks, QuickFix Renovation",
			recommandation:
				"OBLIGATOIRE par la loi. Refuser immédiatement. Risque financier total en cas de défaut.",
		},
		{
			type: "rge_invalide",
			gravite: "haute",
			description: "RGE expiré ou absent.",
			devisConcerne:
				"FastBuild Pro (expiré), EconomyWorks (absent), QuickFix (absent)",
			recommandation:
				"Perte d'accès à toutes les aides financières (MaPrimeRénov', CEE, éco-PTZ). Non viable.",
		},
		{
			type: "prix_anormal",
			gravite: "haute",
			description: "Prix anormalement bas vs qualité annoncée.",
			devisConcerne: "EconomyWorks",
			montantImpacte: "Économie de 1 500 € mais risque travail non déclaré",
			recommandation:
				"Suspicion de travail au noir. À éviter absolument (fraude, pas de garantie).",
		},
		{
			type: "qualite_douteuse",
			gravite: "haute",
			description: "Absence de détails sur matériaux ou techniques de pose.",
			devisConcerne: "QuickFix Renovation",
			recommandation:
				"Impossible d'évaluer la qualité. Déconseillé complètement.",
		},
	],

	analyseParDevis: [
		{
			devisId: "Devis A",
			entreprise: "FastBuild Pro",
			totalHt: 3_600.0,
			totalTtc: 3_960.0,
			noteGlobale: 4.2,
			conformite: {
				delais: true,
				garanties: true,
				assurances: true,
				mentionsLegales: false,
			},
			pointsForts: ["Assurance décennale présente", "Délai clair (3 semaines)"],
			pointsFaibles: [
				"❌ RGE expiré (mai 2024)",
				"Garantie insuffisante (3 ans)",
				"Pas d'info sur marque peinture",
				"Références clients manquantes",
				"Prix questionnable vs marché",
			],
		},
		{
			devisId: "Devis B",
			entreprise: "EconomyWorks",
			totalHt: 2_200.0,
			totalTtc: 2_420.0,
			noteGlobale: 2.9,
			conformite: {
				delais: false,
				garanties: false,
				assurances: false,
				mentionsLegales: false,
			},
			pointsForts: ["Prix très bas"],
			pointsFaibles: [
				"❌ PAS D'ASSURANCE DÉCENNALE",
				"❌ PAS DE RGE",
				"Aucun détail sur matériaux",
				"Pas de délai clairement défini",
				"Pas de garantie mentionnée",
				"Suspicion travail non déclaré",
				"Entreprise sans historique vérifiable",
			],
		},
		{
			devisId: "Devis C",
			entreprise: "QuickFix Renovation",
			totalHt: 4_100.0,
			totalTtc: 4_510.0,
			noteGlobale: 1.8,
			conformite: {
				delais: false,
				garanties: false,
				assurances: false,
				mentionsLegales: false,
			},
			pointsForts: ["Délai annoncé court"],
			pointsFaibles: [
				"❌ AUCUNE ASSURANCE",
				"❌ AUCUNE CERTIFICATION RGE",
				"❌ AUCUNE GARANTIE",
				"Prix élevé malgré prestations minimalistes",
				"Zéro détails techniques",
				"Zéro mentions légales",
				"Références impossibles à vérifier",
				"À PROSCRIRE ABSOLUMENT",
			],
		},
	],

	tableauComparatif: [
		{
			poste: "Peinture (type)",
			ecartMax: "N/A",
			fastbuild: "Standard (non spécifiée)",
			economy: "Basique (inconnue)",
			quickfix: "??? Non mentionné",
		},
		{
			poste: "Préparation support",
			ecartMax: "35%",
			fastbuild: "700 €",
			economy: "400 €",
			quickfix: "1 200 € ⚠️",
		},
		{
			poste: "Main d'œuvre",
			ecartMax: "67%",
			fastbuild: "1 500 €",
			economy: "900 €",
			quickfix: "1 800 € ⚠️",
		},
		{
			poste: "Assurance décennale",
			ecartMax: "N/A",
			fastbuild: "✅ Inclue",
			economy: "❌ Absent",
			quickfix: "❌ Absent",
		},
		{
			poste: "RGE Certification",
			ecartMax: "N/A",
			fastbuild: "❌ Expiré",
			economy: "❌ Absent",
			quickfix: "❌ Absent",
		},
		{
			poste: "💰 TOTAL TTC",
			alerte: "AUCUN DEVIS SATISFAISANT",
			ecartMax: "N/A",
			fastbuild: "3 960 €",
			economy: "2 420 € ⚠️",
			quickfix: "4 510 € ⚠️",
		},
	],

	recommandationFinale: {
		devisRecommande:
			"AUCUN. Refuser les trois et relancer un nouvel appel d'offres.",
		raisons: [
			"FastBuild Pro : RGE expiré = perte d'aides financières",
			"EconomyWorks : prix anormalement bas = risque travail au noir",
			"QuickFix Renovation : carences légales totales = risque maximum",
		],
		conditions: [
			"Refuser immédiatement les trois devis",
			"Relancer auprès d'entreprises RGE valides et assurées",
			"Vérifier les avis Google/trustpilot avant de contacter",
			"Exiger preuve d'assurance ET RGE avant signature",
		],
		alternatives:
			"Lancer un nouvel appel d'offres. Les trois options actuelles présentent des risques trop élevés.",
	},
};

// Export tout
export const MARKETING_FAKE_DATA_SCENARIOS = {
	scenario1_good_vs_bad: SCENARIO_1_GOOD_VS_BAD,
	scenario2_both_good: SCENARIO_2_BOTH_GOOD,
	scenario3_all_bad: SCENARIO_3_ALL_BAD,
};

// Default pour la landing
export const DEFAULT_MARKETING_SCENARIO = SCENARIO_1_GOOD_VS_BAD;
