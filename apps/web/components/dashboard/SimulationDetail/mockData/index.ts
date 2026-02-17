import type { SimulationAnalysis } from "../SimulationDetail.types";

/**
 * SIMULATION 1 : Rénovation salle de bain
 * Cas "moyen" - risques détectés, estimation claire
 */
export const SIMULATION_1_BATHROOM_RENOVATION: SimulationAnalysis = {
	id: "sim_bathroom_001",
	data: {
		entete: {
			titreMetier: "Artisan Carreleur Qualifié",
			syntheseProjet:
				"Rénovation complète de salle de bain avec pose de carrelage et faïence, remplacement des sanitaires.",
			localisationStylisee: "50320, Manche",
		},
		expertiseVisuelle:
			"Salle de bain de 12 m² avec papier peint vieilli et carrelage mural ancien. Accès facile mais nécessite protection des éléments existants.",
		conseilsTechniques: [
			"Prévoir ventilation mécanique (VMC) si absente - obligatoire pièce humide",
			"Respecter temps de séchage : 48h chape avant carrelage, 24h joints avant silicone",
			"Choisir carrelage antidérapant R10 minimum pour sol salle d'eau",
			"Vérifier pente évacuation douche/baignoire : minimum 2% vers siphon",
		],
		scenariosDecouverte: [
			{
				risque: "Chape dégradée sous carrelage nécessitant ragréage",
				impact: "+300 € à +600 €",
				probabilite: "moyenne (30-40%)",
				causeProbable: "Humidité historique mal gérée",
				impactBudgetaire: "300-600 €",
			},
			{
				risque: "Plomberie cuivre piquée à remplacer",
				impact: "+400 € à +800 €",
				probabilite: "faible si < 20 ans (10-15%)",
				causeProbable: "Corrosion du cuivre ancien",
				impactBudgetaire: "400-800 €",
			},
			{
				risque: "Amiante dans colle carrelage (si avant 1997)",
				impact: "+500 € à +1500 € (diagnostic + dépose spécialisée)",
				probabilite: "à vérifier selon année construction",
				causeProbable: "Matériaux anciens contenant amiante",
				impactBudgetaire: "500-1500 €",
			},
		],
		metreEstime: {
			items: [
				{
					label: "Surface sol",
					valeur: "12 m²",
					precision: "± 1 m²",
					description: "Mesuré via analyse carrelage existant",
				},
				{
					label: "Surface murs",
					valeur: "25 m²",
					precision: "± 2 m²",
					description: "Faïence à poser",
				},
				{
					label: "Linéaire plinthes",
					valeur: "14 ml",
					precision: null,
					description: "Périmètre salle de bain",
				},
				{
					label: "Volume déchets",
					valeur: "1.5 m³",
					precision: null,
					description: "Carrelage + faïence à évacuer",
				},
			],
		},
		chiffrage: {
			tva: 219.07,
			tauxTva: 0.055,
			totalHtProbable: 3983,
			totalTtcProbable: 4202.07,
			fourchetteEstimation: {
				min: 3571.76,
				max: 4832.38,
			},
			detailsGeneraux: [
				{
					item: "Dépose carrelage sol + faïence murs",
					totalHt: "264 €",
					quantite: "12 m² sol + 25 m² murs",
					remarque: "Évacuation 1.5m³ déchets incluse",
					fournitures: "0 €",
					tauxHoraire: "44 €/h",
					tempsEstime: "6h",
				},
				{
					item: "Étanchéité SPEC (système liquide)",
					totalHt: "300 €",
					quantite: "Zone douche 4 m²",
					remarque: "Obligatoire zone éclaboussure, norme DTU 43.1",
					fournitures: "120 €",
					tauxHoraire: "60 €/h",
					tempsEstime: "3h",
				},
				{
					item: "Fourniture + pose carrelage sol",
					totalHt: "1132 €",
					quantite: "12 m² + 10% = 13.2 m²",
					remarque: "Grès cérame 60×60cm, pose droite",
					fournitures: "660 €",
					tauxHoraire: "59 €/h",
					tempsEstime: "8h",
				},
				{
					item: "Fourniture + pose faïence murale",
					totalHt: "1115 €",
					quantite: "25 m² + 5% = 26.25 m²",
					remarque: "Faïence 25×40cm blanche brillante",
					fournitures: "525 €",
					tauxHoraire: "59 €/h",
					tempsEstime: "10h",
				},
			],
		},
		fiabilite: {
			indice: 0.65,
			facteursLimitants: [
				"Pas de visite technique sur place",
				"État chape non vérifiable avant dépose",
				"Dimensions basées sur estimation visuelle (±10%)",
				"Postes potentiellement manquants : Évacuation déchets",
			],
		},
	},
	metadata: {
		domain: "building",
		location: "50320",
		analyzedAt: "2026-02-17T10:30:00Z",
		confidenceIndex: 0.65,
	},
};

/**
 * SIMULATION 2 : Isolation thermique combles
 * Cas "bon" - peu de risques, très claire
 */
export const SIMULATION_2_INSULATION_ATTIC: SimulationAnalysis = {
	id: "sim_attic_002",
	data: {
		entete: {
			titreMetier: "Spécialiste Isolation Thermique",
			syntheseProjet:
				"Isolation complète des combles aménagés avec pose de laine soufflée et membrane pare-vapeur.",
			localisationStylisee: "75010, Paris",
		},
		expertiseVisuelle:
			"Combles de 45 m² bien accessibles, structure bois en bon état, pas de signe d'humidité ou infiltrations.",
		conseilsTechniques: [
			"Prévoir membrane pare-vapeur avant isolation pour éviter condensation",
			"Épaisseur minimum 20 cm de laine (résistance R ≥ 7 m².K/W)",
			"Assurer la ventilation des rampants (passage air 2 cm minimum)",
			"Respecter norme RT 2012 pour éligibilité MaPrimeRénov'",
		],
		scenariosDecouverte: [
			{
				risque: "Pont thermique au niveau des chevrons",
				impact: "+200 € à +400 €",
				probabilite: "faible (5-10%)",
				causeProbable: "Configuration toiture complexe",
				impactBudgetaire: "200-400 €",
			},
		],
		metreEstime: {
			items: [
				{
					label: "Surface combles",
					valeur: "45 m²",
					precision: "± 2 m²",
					description: "Mesuré selon plan cadastral + relevé visuel",
				},
				{
					label: "Volume laine",
					valeur: "9 m³",
					precision: null,
					description: "À 20 cm d'épaisseur",
				},
				{
					label: "Membrane pare-vapeur",
					valeur: "45 m²",
					precision: null,
					description: "Même surface que combles",
				},
			],
		},
		chiffrage: {
			tva: 387.5,
			tauxTva: 0.055,
			totalHtProbable: 7050,
			totalTtcProbable: 7437.5,
			fourchetteEstimation: {
				min: 6800,
				max: 8200,
			},
			detailsGeneraux: [
				{
					item: "Laine de roche soufflée (9 m³)",
					totalHt: "2700 €",
					quantite: "45 m² à 20 cm",
					remarque: "Conductivité thermique λ = 0.035 W/m.K",
					fournitures: "1800 €",
					tauxHoraire: "45 €/h",
					tempsEstime: "20h",
				},
				{
					item: "Membrane pare-vapeur + fixation",
					totalHt: "1350 €",
					quantite: "45 m²",
					remarque: "Sd ≥ 10 m, étanchéité à l'air",
					fournitures: "450 €",
					tauxHoraire: "60 €/h",
					tempsEstime: "15h",
				},
				{
					item: "Pare-pluie rampants + ventilation",
					totalHt: "900 €",
					quantite: "45 m²",
					remarque: "Passage air 2 cm, fixation conforme",
					fournitures: "300 €",
					tauxHoraire: "50 €/h",
					tempsEstime: "12h",
				},
				{
					item: "Sécurisation accès + nettoyage",
					totalHt: "450 €",
					quantite: "Ensemble",
					remarque: "Échafaudage, protection mobilier",
					fournitures: "100 €",
					tauxHoraire: "35 €/h",
					tempsEstime: "10h",
				},
			],
		},
		fiabilite: {
			indice: 0.82,
			facteursLimitants: [
				"Vérification structurelle sur site requise",
				"Présence éventuellement d'amiante si construction avant 1997",
			],
		},
	},
	metadata: {
		domain: "building",
		location: "75010",
		analyzedAt: "2026-02-17T11:15:00Z",
		confidenceIndex: 0.82,
	},
};

/**
 * SIMULATION 3 : Remplacement menuiserie fenêtres
 * Cas "simple" - peu de variables
 */
export const SIMULATION_3_WINDOW_REPLACEMENT: SimulationAnalysis = {
	id: "sim_windows_003",
	data: {
		entete: {
			titreMetier: "Menuisier Aluminium PVC Spécialisé",
			syntheseProjet:
				"Remplacement de 6 fenêtres simples vitrage par fenêtres double vitrage, PVC blanc.",
			localisationStylisee: "13013, Marseille",
		},
		expertiseVisuelle:
			"6 fenêtres ancien cadre bois, bon état de la maçonnerie, accès facile depuis intérieur.",
		conseilsTechniques: [
			"Fenêtres RT 2012 minimum (Uw ≤ 1.3 W/m².K)",
			"Pose en tunnel avec ITE (isolation thermique par l'extérieur) recommandée",
			"Traitement des appuis en dévers pour éviter infiltrations",
			"Calfeutrement silicone professionnel requis",
		],
		scenariosDecouverte: [
			{
				risque: "Maçonnerie dégradée nécessitant rejointoiement",
				impact: "+600 € à +1200 €",
				probabilite: "moyenne (25-35%)",
				causeProbable: "Humidité ou fissures en tableau",
				impactBudgetaire: "600-1200 €",
			},
		],
		metreEstime: {
			items: [
				{
					label: "Nombre fenêtres",
					valeur: "6",
					precision: null,
					description: "Fenêtres à remplacer",
				},
				{
					label: "Surface moyenne par fenêtre",
					valeur: "1.5 m²",
					precision: "± 0.3 m²",
					description: "Estimée 1.2m x 1.25m",
				},
				{
					label: "Surface totale",
					valeur: "9 m²",
					precision: null,
					description: "Vitrage",
				},
			],
		},
		chiffrage: {
			tva: 275,
			tauxTva: 0.055,
			totalHtProbable: 5000,
			totalTtcProbable: 5275,
			fourchetteEstimation: {
				min: 4500,
				max: 6200,
			},
			detailsGeneraux: [
				{
					item: "Fenêtres PVC double vitrage (6x)",
					totalHt: "2400 €",
					quantite: "6 fenêtres 1.2m x 1.25m",
					remarque: "Uw = 1.1 W/m².K, étanchéité A4",
					fournitures: "2400 €",
					tauxHoraire: "0 €/h",
					tempsEstime: "0h",
				},
				{
					item: "Pose dépose + encadrement",
					totalHt: "1800 €",
					quantite: "6 fenêtres",
					remarque: "Pose en tableau, calfeutrement",
					fournitures: "200 €",
					tauxHoraire: "80 €/h",
					tempsEstime: "20h",
				},
				{
					item: "Traitement appuis + joints silicone",
					totalHt: "600 €",
					quantite: "6 fenêtres",
					remarque: "Protection contre infiltrations",
					fournitures: "150 €",
					tauxHoraire: "45 €/h",
					tempsEstime: "10h",
				},
				{
					item: "Nettoyage + gestion déchets",
					totalHt: "200 €",
					quantite: "Ensemble",
					remarque: "Évacuation anciennes fenêtres",
					fournitures: "0 €",
					tauxHoraire: "40 €/h",
					tempsEstime: "5h",
				},
			],
		},
		fiabilite: {
			indice: 0.78,
			facteursLimitants: [
				"État maçonnerie à confirmer après dépose",
				"Dimensions fenêtres estimées (relevé sur site requis)",
			],
		},
	},
	metadata: {
		domain: "building",
		location: "13013",
		analyzedAt: "2026-02-17T12:00:00Z",
		confidenceIndex: 0.78,
	},
};

// Export tout
export const MARKETING_FAKE_SIMULATIONS = {
	simulation1_bathroom: SIMULATION_1_BATHROOM_RENOVATION,
	simulation2_insulation: SIMULATION_2_INSULATION_ATTIC,
	simulation3_windows: SIMULATION_3_WINDOW_REPLACEMENT,
};

// Default pour la landing (le plus équilibré)
export const DEFAULT_MARKETING_SIMULATION = SIMULATION_1_BATHROOM_RENOVATION;
