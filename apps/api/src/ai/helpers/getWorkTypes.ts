// ============================================================
// RÉFÉRENTIEL DE PRIX PAR TYPE DE TRAVAUX (France 2025-2026)
// À multiplier par coefficientTarif pour ajustement régional
// Sources : CAPEB, FFB, Batiprix, retours terrain artisans
// ============================================================

type Gamme = "bas" | "moyen" | "haut";

export interface WorkTypeGamme {
	gamme: Gamme;
	coef: number;
}

export interface WorkTypePrice {
	label: string;
	tva: number;
	prixM2?: { min: number; max: number; unite: string };
	budgetTypique: { min: number; max: number; description: string };
	tauxHoraire: { min: number; max: number; metier: string }[];
	postesObligatoires?: string[];
	postesOptionnels?: string[];
	prixUnitaires?: { label: string; min: number; max: number; unite: string }[];
	verification: string;
	permis?: string;
}

export const workTypePricing: Record<string, WorkTypePrice> = {
	extension: {
		label: "Extension / Véranda / Sas",
		tva: 0.2,
		prixM2: { min: 1500, max: 3500, unite: "€/m² TTC" },
		budgetTypique: {
			min: 25000,
			max: 80000,
			description: "Extension 15-30m² hors cuisine/SDB",
		},
		tauxHoraire: [
			{ min: 58, max: 75, metier: "Maçon" },
			{ min: 60, max: 78, metier: "Charpentier" },
			{ min: 62, max: 80, metier: "Menuisier alu/PVC" },
			{ min: 55, max: 68, metier: "Couvreur" },
			{ min: 58, max: 75, metier: "Plaquiste" },
		],
		postesObligatoires: [
			"Terrassement + fondations",
			"Élévation murs",
			"Charpente + couverture",
			"Menuiseries extérieures",
			"Étanchéité raccordement",
			"Isolation RE2020",
			"Placo + peinture",
			"Revêtement sol",
			"Évacuation EP",
			"Évacuation déchets",
		],
		postesOptionnels: [
			"Électricité",
			"Chauffage",
			"Plomberie",
			"Volets / pergola",
			"Bardage extérieur",
		],
		prixUnitaires: [
			{ label: "Terrassement mini-pelle", min: 50, max: 90, unite: "€/m³" },
			{ label: "Dalle béton armé 15cm", min: 100, max: 180, unite: "€/m²" },
			{
				label: "Ossature bois 145mm + isolation",
				min: 180,
				max: 320,
				unite: "€/m² mur",
			},
			{
				label: "Baie vitrée alu coulissante 2v",
				min: 1800,
				max: 4500,
				unite: "€ posée",
			},
			{
				label: "Toiture terrasse étanchéité bitu",
				min: 120,
				max: 220,
				unite: "€/m²",
			},
			{
				label: "Couverture tuiles terre cuite",
				min: 130,
				max: 200,
				unite: "€/m²",
			},
			{ label: "Étude de sol G2", min: 1200, max: 2500, unite: "€ forfait" },
			{
				label: "Ouverture mur porteur extérieur",
				min: 4000,
				max: 12000,
				unite: "€ tout compris",
			},
			{
				label: "Raccordement réseaux depuis existant",
				min: 1500,
				max: 4500,
				unite: "€ forfait",
			},
			{
				label: "Bardage bois/composite posé",
				min: 80,
				max: 160,
				unite: "€/m²",
			},
			{
				label: "Véranda alu standard 15m²",
				min: 12000,
				max: 25000,
				unite: "€ tout compris",
			},
			{
				label: "Isolation sol dalle béton RE2020",
				min: 60,
				max: 110,
				unite: "€/m²",
			},
		],
		verification: "1500-3500€/m² TTC. Devis < 1500€/m² = second œuvre absent.",
		permis: "Déclaration préalable. Permis si > 20m² ou total > 40m².",
	},

	salle_de_bain: {
		label: "Salle de bain",
		tva: 0.1,
		prixM2: { min: 1200, max: 3000, unite: "€/m² TTC rénovation complète" },
		budgetTypique: {
			min: 8000,
			max: 20000,
			description: "SDB 5-8m² dépose + réfection complète",
		},
		tauxHoraire: [
			{ min: 55, max: 72, metier: "Carreleur" },
			{ min: 62, max: 80, metier: "Plombier" },
			{ min: 58, max: 72, metier: "Électricien" },
		],
		postesObligatoires: [
			"Dépose complète + évacuation",
			"Étanchéité SPEC/SEL zone douche",
			"Plomberie (arrivées + évacuations + robinetterie)",
			"Carrelage sol R10 min",
			"Faïence murs",
			"Sanitaires",
			"Électricité NF C 15-100 zones 0/1/2",
			"VMC",
			"Finitions (joints silicone, miroir)",
		],
		postesOptionnels: [
			"Sèche-serviettes",
			"Douche italienne",
			"Meuble vasque suspendu HdG",
			"Éclairage LED encastré IP44",
			"Receveur extra-plat",
			"WC suspendu bâti-support",
		],
		prixUnitaires: [
			{
				label: "Receveur douche 80x80 acrylique",
				min: 150,
				max: 400,
				unite: "€/unité",
			},
			{
				label: "Receveur extra-plat 90x90",
				min: 350,
				max: 900,
				unite: "€/unité",
			},
			{
				label: "Meuble vasque complet 60cm",
				min: 400,
				max: 2500,
				unite: "€/unité",
			},
			{
				label: "WC suspendu + bâti-support",
				min: 600,
				max: 1800,
				unite: "€ posée",
			},
			{
				label: "Carrelage sol grès cérame posé",
				min: 55,
				max: 120,
				unite: "€/m²",
			},
			{ label: "Faïence murale posée", min: 45, max: 100, unite: "€/m²" },
			{ label: "Robinetterie lavabo", min: 80, max: 500, unite: "€/unité" },
			{ label: "Colonne de douche", min: 200, max: 1200, unite: "€/unité" },
			{
				label: "Modification évacuation fonte/plomb → PVC",
				min: 450,
				max: 1200,
				unite: "€ forfait",
			},
			{
				label: "Kit étanchéité sous carrelage SEL/SPEC",
				min: 25,
				max: 45,
				unite: "€/m²",
			},
			{
				label: "Paroi de douche verre anticalcaire",
				min: 350,
				max: 1100,
				unite: "€ posée",
			},
			{ label: "Doublage BA13 Hydrofuge", min: 50, max: 85, unite: "€/m²" },
			{
				label: "Douche italienne receveur inclus 90x90",
				min: 1500,
				max: 3500,
				unite: "€ tout compris",
			},
			{
				label: "Baignoire îlot fournie posée",
				min: 2000,
				max: 6000,
				unite: "€ tout compris",
			},
			{
				label: "Ventilation VMC hygro posée",
				min: 400,
				max: 900,
				unite: "€ TTC",
			},
			{
				label: "Sèche-serviettes électrique posé",
				min: 300,
				max: 800,
				unite: "€/unité",
			},
		],
		verification:
			"STANDARD 6m²: 8000€-12000€ TTC. LUXE: jusqu'à 20000€. > 20000€ sur 6m² = sur-estimation.",
	},

	cuisine: {
		label: "Cuisine",
		tva: 0.1,
		budgetTypique: {
			min: 5000,
			max: 60000,
			description: "Pose seule : 1200-3000€. Milieu : 10-25k€. HdG : 30-60k€",
		},
		tauxHoraire: [
			{ min: 55, max: 72, metier: "Poseur cuisine" },
			{ min: 62, max: 80, metier: "Plombier" },
			{ min: 58, max: 72, metier: "Électricien" },
			{ min: 52, max: 68, metier: "Carreleur" },
		],
		postesObligatoires: [
			"Dépose ancienne cuisine + évacuation",
			"Plomberie (arrivées + évacuation + LV)",
			"Électricité (circuits dédiés NF C 15-100)",
			"Meubles bas et hauts",
			"Plan de travail + découpes",
			"Crédence",
			"Finitions",
		],
		postesOptionnels: [
			"Îlot central",
			"Hotte aspirante",
			"Carrelage sol",
			"Peinture murs",
			"Éclairage LED",
			"Électroménager encastrable",
		],
		prixUnitaires: [
			{
				label: "Pose cuisine client (mains seules)",
				min: 1200,
				max: 3000,
				unite: "€ forfait",
			},
			{
				label: "Cuisine IKEA/Confo fournie posée",
				min: 4000,
				max: 9000,
				unite: "€ tout compris",
			},
			{
				label: "Cuisine milieu de gamme fournie posée",
				min: 9000,
				max: 25000,
				unite: "€ tout compris",
			},
			{
				label: "Cuisine HdG fournie posée",
				min: 25000,
				max: 60000,
				unite: "€ tout compris",
			},
			{ label: "Plan de travail stratifié", min: 200, max: 500, unite: "€/ml" },
			{
				label: "Plan de travail granit/quartz",
				min: 600,
				max: 1800,
				unite: "€/ml",
			},
			{
				label: "Hotte murale inox",
				min: 300,
				max: 1500,
				unite: "€ fournie posée",
			},
			{
				label: "Modification élec circuits spécialisés",
				min: 1500,
				max: 3500,
				unite: "€ forfait",
			},
			{ label: "Crédence verre ou inox", min: 150, max: 400, unite: "€/ml" },
			{
				label: "Îlot central avec élec/évacuation",
				min: 2500,
				max: 7000,
				unite: "€ tout compris",
			},
			{
				label: "Pose évier + robinetterie",
				min: 250,
				max: 600,
				unite: "€ posé",
			},
			{
				label: "Carrelage sol cuisine 30m²",
				min: 1800,
				max: 4000,
				unite: "€ tout compris",
			},
			{
				label: "Dépose cuisine + évacuation",
				min: 400,
				max: 900,
				unite: "€ forfait",
			},
		],
		verification:
			"Pose seule : 1200-3000€. Cuisine complète < 4000€ irréaliste si élec + plomberie incluses.",
	},

	toiture: {
		label: "Toiture / Charpente",
		tva: 0.1,
		prixM2: {
			min: 150,
			max: 500,
			unite: "€/m² TTC matériaux + pose + échafaudage",
		},
		budgetTypique: {
			min: 15000,
			max: 70000,
			description: "Réfection complète 100m² tuiles + zinguerie + échafaudage",
		},
		tauxHoraire: [
			{ min: 55, max: 72, metier: "Couvreur" },
			{ min: 62, max: 78, metier: "Charpentier" },
			{ min: 52, max: 65, metier: "Zingueur" },
		],
		postesObligatoires: [
			"Échafaudage fixe sécurisé",
			"Dépose + évacuation (benne)",
			"Inspection + traitement charpente",
			"Sous-toiture écran HPV",
			"Lattage / contre-lattage",
			"Couverture",
			"Zinguerie complète",
			"Raccords cheminées + lucarnes",
			"Évacuation déchets",
		],
		postesOptionnels: [
			"Isolation sarking",
			"Velux",
			"Nettoyage + hydrofugation",
			"Renfort charpente",
			"Anti-mousse",
		],
		prixUnitaires: [
			{ label: "Tuiles terre cuite posées", min: 130, max: 200, unite: "€/m²" },
			{
				label: "Ardoises naturelles posées",
				min: 220,
				max: 500,
				unite: "€/m²",
			},
			{
				label: "Ardoises fibrociment posées",
				min: 120,
				max: 180,
				unite: "€/m²",
			},
			{ label: "Bac acier isolé posé", min: 90, max: 180, unite: "€/m²" },
			{ label: "Zinc joint debout posé", min: 200, max: 400, unite: "€/m²" },
			{ label: "Échafaudage façade", min: 25, max: 50, unite: "€/m² façade" },
			{ label: "Gouttière zinc posée", min: 50, max: 90, unite: "€/ml" },
			{ label: "Gouttière PVC posée", min: 25, max: 45, unite: "€/ml" },
			{
				label: "Velux GGL standard posé",
				min: 900,
				max: 1800,
				unite: "€/unité",
			},
			{ label: "Remplacement chevron/panne", min: 80, max: 250, unite: "€/ml" },
			{
				label: "Abbergement cheminée plomb/zinc",
				min: 450,
				max: 950,
				unite: "€/unité",
			},
			{
				label: "Nettoyage toiture + hydrofugation 100m²",
				min: 1500,
				max: 3500,
				unite: "€ forfait",
			},
			{
				label: "Lucarne rampante posée",
				min: 3500,
				max: 8000,
				unite: "€/unité",
			},
			{
				label: "Isolation sarking 120mm PUR posé",
				min: 120,
				max: 200,
				unite: "€/m²",
			},
			{
				label: "Traitement charpente curatif + préventif",
				min: 20,
				max: 45,
				unite: "€/m²",
			},
		],
		verification:
			"Min 150€/m² TTC. Tuiles : 180-250€/m². Ardoises naturelles : 300-500€/m². Échafaudage = 15-25% du budget.",
	},

	facade: {
		label: "Façade / Ravalement",
		tva: 0.1,
		prixM2: { min: 60, max: 200, unite: "€/m² TTC échafaudage inclus" },
		budgetTypique: {
			min: 8000,
			max: 40000,
			description: "Ravalement complet maison 80-150m²",
		},
		tauxHoraire: [
			{ min: 52, max: 68, metier: "Façadier" },
			{ min: 55, max: 70, metier: "Peintre façade" },
		],
		postesObligatoires: [
			"Échafaudage (> 3m)",
			"Nettoyage HP",
			"Traitement fissures",
			"Enduit ou peinture finition",
			"Finitions périphériques",
		],
		postesOptionnels: [
			"Hydrofugation",
			"ITE +140-280€/m²",
			"Remplacement joints dilatation",
			"Traitement fissures structurelles",
			"Peinture fenêtres + volets",
		],
		prixUnitaires: [
			{
				label: "Ravalement enduit monocouche projeté",
				min: 60,
				max: 100,
				unite: "€/m²",
			},
			{
				label: "Ravalement enduit à la truelle",
				min: 90,
				max: 150,
				unite: "€/m²",
			},
			{ label: "Peinture façade 2 couches", min: 40, max: 80, unite: "€/m²" },
			{ label: "ITE polystyrène + enduit", min: 140, max: 220, unite: "€/m²" },
			{
				label: "ITE laine de roche + enduit",
				min: 160,
				max: 280,
				unite: "€/m²",
			},
			{ label: "Hydrofugation seule", min: 15, max: 30, unite: "€/m²" },
			{
				label: "Échafaudage tubulaire",
				min: 25,
				max: 50,
				unite: "€/m² façade",
			},
			{
				label: "Taxe domaine public (échafaudage rue)",
				min: 150,
				max: 600,
				unite: "€/mois",
			},
			{
				label: "Nettoyage cryogénique/sablage pierres",
				min: 45,
				max: 110,
				unite: "€/m²",
			},
			{
				label: "Réfection modénatures / corniches pierre",
				min: 120,
				max: 450,
				unite: "€/ml",
			},
			{
				label: "Jointoiement pierre de taille",
				min: 80,
				max: 180,
				unite: "€/m²",
			},
			{
				label: "Peinture volets bois (paire)",
				min: 150,
				max: 350,
				unite: "€/paire",
			},
			{
				label: "Traitement fissures structurelles injection résine",
				min: 200,
				max: 500,
				unite: "€/ml",
			},
		],
		verification:
			"Min 60€/m² peinture. Enduit monocouche : 80-120€/m². ITE : 160-300€/m².",
		permis:
			"Déclaration préalable souvent requise en zone ABF ou PLU spécifique.",
	},

	isolation: {
		label: "Isolation thermique",
		tva: 0.055,
		prixM2: { min: 20, max: 280, unite: "€/m² selon type" },
		budgetTypique: {
			min: 2000,
			max: 30000,
			description:
				"Variable selon surface et type (combles, ITE, ITI, plancher)",
		},
		tauxHoraire: [
			{ min: 48, max: 65, metier: "Isolateur / souffleur" },
			{ min: 50, max: 65, metier: "Plaquiste (ITI/ITE)" },
		],
		postesObligatoires: [
			"Fourniture isolant certifié ACERMI",
			"Pose",
			"Pare-vapeur si nécessaire",
			"Finitions",
		],
		postesOptionnels: [
			"Traitement charpente",
			"VMC double flux",
			"Trappe d'accès isolée",
		],
		prixUnitaires: [
			{
				label: "Combles perdus soufflage laine cellulose/roche",
				min: 25,
				max: 55,
				unite: "€/m²",
			},
			{
				label: "Combles aménageables rouleaux entre chevrons",
				min: 35,
				max: 90,
				unite: "€/m²",
			},
			{
				label: "ITE polystyrène graphité 14cm",
				min: 140,
				max: 220,
				unite: "€/m²",
			},
			{ label: "ITE laine de roche 14cm", min: 160, max: 280, unite: "€/m²" },
			{ label: "ITI murs plaque+laine 100mm", min: 40, max: 90, unite: "€/m²" },
			{
				label: "Plancher bas sous-sol/vide sanitaire",
				min: 25,
				max: 70,
				unite: "€/m²",
			},
			{ label: "Sarking toiture 100mm PUR", min: 80, max: 160, unite: "€/m²" },
			{
				label: "Dépose ancienne isolation laine verre",
				min: 10,
				max: 25,
				unite: "€/m²",
			},
			{
				label: "Test infiltrométrie + rubans",
				min: 600,
				max: 1200,
				unite: "€ forfait",
			},
			{
				label: "Isolation plancher chauffant hydraulique",
				min: 45,
				max: 90,
				unite: "€/m²",
			},
			{
				label: "Isolation toiture terrasse étanchéité + isolant",
				min: 120,
				max: 220,
				unite: "€/m²",
			},
			{
				label: "Audit énergétique DPE",
				min: 400,
				max: 800,
				unite: "€ forfait",
			},
		],
		verification:
			"Artisan RGE obligatoire pour aides. Combles soufflage : 25-55€/m². ITE : 140-280€/m².",
	},

	menuiserie: {
		label: "Menuiseries extérieures",
		tva: 0.055,
		budgetTypique: {
			min: 1500,
			max: 35000,
			description: "1 fenêtre PVC à remplacement complet 10 fenêtres + baie",
		},
		tauxHoraire: [{ min: 62, max: 78, metier: "Menuisier poseur" }],
		postesObligatoires: [
			"Dépose ancienne menuiserie",
			"Fourniture menuiserie PVC/alu/bois",
			"Pose + calfeutrement",
			"Raccordement bavette + appui",
			"Rebouchage + finitions intérieures",
		],
		postesOptionnels: [
			"Volets roulants",
			"Stores",
			"Grilles ventilation",
			"Coffre VR rénovation",
		],
		prixUnitaires: [
			{
				label: "Fenêtre PVC DV dépose totale 60x120",
				min: 550,
				max: 900,
				unite: "€ posée TTC",
			},
			{
				label: "Fenêtre alu DV dépose totale 60x120",
				min: 800,
				max: 1500,
				unite: "€ posée TTC",
			},
			{ label: "Fenêtre bois DV", min: 900, max: 2000, unite: "€ posée TTC" },
			{
				label: "Fenêtre triple vitrage PVC",
				min: 700,
				max: 1200,
				unite: "€ posée TTC",
			},
			{
				label: "Baie vitrée alu coulissante 2v 240x215",
				min: 2000,
				max: 5000,
				unite: "€ posée TTC",
			},
			{
				label: "Porte d'entrée alu sécurité",
				min: 1800,
				max: 4500,
				unite: "€ posée TTC",
			},
			{
				label: "Porte-fenêtre PVC 2v",
				min: 900,
				max: 2000,
				unite: "€ posée TTC",
			},
			{
				label: "Volet roulant électrique rénovation",
				min: 500,
				max: 1000,
				unite: "€/unité",
			},
			{
				label: "Volet battant alu (paire)",
				min: 400,
				max: 900,
				unite: "€ posée",
			},
			{
				label: "Fenêtre bois Mouton/Gueule de loup Haussmannien",
				min: 1800,
				max: 3500,
				unite: "€ HT posé",
			},
			{
				label: "Option vitrage acoustique 44.2/16/6",
				min: 250,
				max: 600,
				unite: "€/fenêtre",
			},
			{
				label: "Porte-fenêtre PVC 2v grande dimension (>2m) avec imposte",
				min: 1800,
				max: 4500,
				unite: "€ posée TTC",
			},
			{
				label: "Option petit bois laiton menuiserie",
				min: 200,
				max: 600,
				unite: "€/menuiserie",
			},
		],
		verification:
			"Fenêtre PVC posée min 550€ TTC. Porte-fenêtre grande dim. avec imposte min 1800€. Moins de 500€ = MO seule ou bas de gamme.",
	},

	amenagement_interieur: {
		label: "Aménagement intérieur / Combles",
		tva: 0.1,
		prixM2: { min: 600, max: 1200, unite: "€/m² TTC combles complet" },
		budgetTypique: {
			min: 18000,
			max: 55000,
			description: "Combles 25-50m² avec Velux, isolation, placo, sol, élec",
		},
		tauxHoraire: [
			{ min: 48, max: 62, metier: "Plaquiste" },
			{ min: 55, max: 70, metier: "Charpentier" },
			{ min: 58, max: 72, metier: "Électricien" },
			{ min: 52, max: 68, metier: "Menuisier" },
		],
		postesObligatoires: [
			"Vérification charpente + renforcement",
			"Isolation rampants R≥6 + plancher",
			"Pare-vapeur",
			"Cloisons placo BA13",
			"Plafonds placo BA13",
			"Électricité (tableau, prises, éclairage, VMC)",
			"Revêtement sol",
			"Peinture 2 couches",
			"Finitions",
		],
		postesOptionnels: [
			"Velux (900-2500€/unité)",
			"SDB dans combles",
			"Escalier accès",
			"VMC double flux",
			"Lucarnes",
		],
		prixUnitaires: [
			{
				label: "Velux GGL standard posé",
				min: 900,
				max: 1800,
				unite: "€/unité",
			},
			{
				label: "Velux + volet roulant électrique",
				min: 1500,
				max: 2800,
				unite: "€/unité",
			},
			{
				label: "Cloison placo BA13 fournie posée",
				min: 45,
				max: 75,
				unite: "€/m²",
			},
			{ label: "Plafond placo sur ossature", min: 40, max: 70, unite: "€/m²" },
			{ label: "Parquet flottant posé", min: 40, max: 90, unite: "€/m²" },
			{
				label: "Isolation rampants laine roche",
				min: 35,
				max: 70,
				unite: "€/m²",
			},
			{
				label: "Escalier quart tournant bois",
				min: 2500,
				max: 6000,
				unite: "€ posé",
			},
			{
				label: "Création trémie escalier",
				min: 800,
				max: 2500,
				unite: "€/unité",
			},
			{ label: "Renforcement plancher bois", min: 45, max: 110, unite: "€/m²" },
		],
		verification: "Min 600€/m² TTC combles complets. 30m² = min 18 000€ TTC.",
	},

	gros_oeuvre: {
		label: "Gros œuvre / Démolition / Fondations",
		tva: 0.2,
		budgetTypique: {
			min: 8000,
			max: 80000,
			description:
				"Ouverture mur porteur : 4-10k€. Dalle 30m² : 8-15k€. Fondations + élévation 50m² : 40-80k€",
		},
		tauxHoraire: [
			{ min: 58, max: 78, metier: "Maçon" },
			{ min: 62, max: 82, metier: "Chef de chantier" },
			{ min: 42, max: 55, metier: "Manœuvre" },
			{ min: 80, max: 120, metier: "Bureau d'études structure" },
		],
		postesObligatoires: [
			"Étude de sol G1-G2",
			"Terrassement",
			"Fondations",
			"Élévation murs",
			"Dalle béton armé",
			"Évacuation déchets",
		],
		postesOptionnels: [
			"Étude structure + plan IPN",
			"Coffrage perdu/banché",
			"Étanchéité fondations",
			"Nivellement + compactage",
		],
		prixUnitaires: [
			{ label: "Terrassement mini-pelle", min: 40, max: 80, unite: "€/m³" },
			{ label: "Dalle béton armé 15-20cm", min: 100, max: 200, unite: "€/m²" },
			{
				label: "Mur parpaing 20cm fourni posé",
				min: 120,
				max: 200,
				unite: "€/m²",
			},
			{ label: "Mur brique monomur", min: 180, max: 300, unite: "€/m²" },
			{
				label: "Ouverture mur porteur + IPN 3ml",
				min: 3500,
				max: 9000,
				unite: "€ tout compris",
			},
			{
				label: "Béton prêt à l'emploi C25/30",
				min: 100,
				max: 140,
				unite: "€/m³",
			},
			{
				label: "Semelles filantes coulées en place",
				min: 150,
				max: 280,
				unite: "€/ml",
			},
			{
				label: "Étayage + sécurisation avant démolition",
				min: 800,
				max: 2500,
				unite: "€ forfait",
			},
			{
				label: "Percement dalle béton passage gaines",
				min: 150,
				max: 450,
				unite: "€/unité",
			},
			{
				label: "Micropieux fondations spéciales",
				min: 300,
				max: 600,
				unite: "€/ml",
			},
			{
				label: "Reprise en sous-oeuvre",
				min: 5000,
				max: 20000,
				unite: "€ forfait",
			},
			{
				label: "Chape béton autonivelante 6cm",
				min: 35,
				max: 65,
				unite: "€/m²",
			},
		],
		verification:
			"Ouverture mur porteur + IPN : min 3500€ TTC (étude structure obligatoire). Dalle 30m² : min 5000€ TTC.",
		permis:
			"Permis si > 20m². Déclaration préalable min. IPN : étude structure obligatoire.",
	},

	plomberie: {
		label: "Plomberie / Chauffage",
		tva: 0.1,
		budgetTypique: {
			min: 1500,
			max: 30000,
			description:
				"Chauffe-eau : 1500-3000€. Réseau logement : 5-15k€. PAC air/eau : 14-25k€",
		},
		tauxHoraire: [
			{ min: 62, max: 82, metier: "Plombier" },
			{ min: 65, max: 88, metier: "Chauffagiste" },
		],
		postesObligatoires: [
			"Dépose existant si remplacement",
			"Fourniture équipements NF/CE",
			"Pose + raccordement (cuivre, PER, multicouche)",
			"Tests pression + étanchéité",
			"Mise en service",
		],
		postesOptionnels: [
			"Traitement eau (adoucisseur)",
			"Calorifugeage",
			"Télémaintenance",
		],
		prixUnitaires: [
			{
				label: "PAC air/eau 11-14kW fournie posée",
				min: 14000,
				max: 25000,
				unite: "€ TTC",
			},
			{
				label: "PAC air/air multi-split 3 zones",
				min: 4000,
				max: 10000,
				unite: "€ TTC",
			},
			{
				label: "Chaudière gaz condensation posée",
				min: 2500,
				max: 6000,
				unite: "€ TTC",
			},
			{
				label: "Chauffe-eau thermodynamique posé",
				min: 2800,
				max: 5000,
				unite: "€ TTC",
			},
			{
				label: "Chauffe-eau électrique 200L posé",
				min: 700,
				max: 1500,
				unite: "€ TTC",
			},
			{
				label: "Radiateur acier inertie sèche posé",
				min: 350,
				max: 700,
				unite: "€/unité",
			},
			{
				label: "Sèche-serviettes eau posé",
				min: 400,
				max: 900,
				unite: "€/unité",
			},
			{
				label: "Plancher chauffant hydraulique réno",
				min: 60,
				max: 120,
				unite: "€/m²",
			},
			{
				label: "Remplacement robinetterie lavabo/évier",
				min: 150,
				max: 450,
				unite: "€/point",
			},
			{
				label: "Création réseau PER par pièce",
				min: 800,
				max: 2000,
				unite: "€ fourni posé",
			},
			{
				label: "Raccordement colonne montante fonte/acier",
				min: 350,
				max: 850,
				unite: "€/point",
			},
			{
				label: "Déplacement radiateur chauffage central",
				min: 400,
				max: 1200,
				unite: "€/unité",
			},
			{ label: "Dépose baignoire fonte", min: 250, max: 550, unite: "€/unité" },
			{
				label: "Adoucisseur d'eau posé",
				min: 1200,
				max: 2500,
				unite: "€ tout compris",
			},
			{
				label: "Ballon solaire thermodynamique posé",
				min: 3500,
				max: 6000,
				unite: "€ TTC",
			},
			{
				label: "Création point d'eau extérieur",
				min: 400,
				max: 900,
				unite: "€ posé",
			},
			{
				label: "Remplacement colonne montante immeuble",
				min: 800,
				max: 2000,
				unite: "€/niveau",
			},
		],
		verification:
			"PAC air/eau : jamais < 12 000€ HT. Chauffe-eau thermodynamique : min 2500€ TTC posé.",
	},

	electricite: {
		label: "Électricité",
		tva: 0.1,
		budgetTypique: {
			min: 1500,
			max: 30000,
			description:
				"Tableau seul : 1500-4000€. Mise aux normes 80m² : 8000-18000€. Installation neuve : 100-200€/m²",
		},
		tauxHoraire: [
			{ min: 58, max: 78, metier: "Électricien" },
			{ min: 65, max: 85, metier: "Électricien chef d'équipe" },
		],
		postesObligatoires: [
			"Fourniture (câbles, appareillage, tableau)",
			"Pose + câblage NF C 15-100",
			"Tableau électrique",
			"Tests (terre, isolement)",
			"Certificat Consuel",
		],
		postesOptionnels: [
			"VMC",
			"Domotique",
			"Borne IRVE",
			"Éclairage extérieur",
			"Photovoltaïque",
		],
		prixUnitaires: [
			{
				label: "Tableau 13 modules posé",
				min: 1200,
				max: 2500,
				unite: "€ TTC",
			},
			{
				label: "Tableau 26 modules posé",
				min: 1800,
				max: 3500,
				unite: "€ TTC",
			},
			{
				label: "Point électrique prise/inter appareillage inclus",
				min: 120,
				max: 220,
				unite: "€/unité",
			},
			{
				label: "Mise aux normes complète 60m²",
				min: 6000,
				max: 12000,
				unite: "€ TTC",
			},
			{
				label: "Mise aux normes complète 100m²",
				min: 10000,
				max: 18000,
				unite: "€ TTC",
			},
			{ label: "Borne IRVE 7kW posée", min: 1000, max: 2500, unite: "€ TTC" },
			{
				label: "VMC simple flux hygro posée",
				min: 600,
				max: 1500,
				unite: "€ TTC",
			},
			{ label: "VMC double flux posée", min: 3000, max: 7000, unite: "€ TTC" },
			{
				label: "Saignée mur brique/plâtre + rebouchage",
				min: 40,
				max: 80,
				unite: "€/ml",
			},
			{
				label: "Point lumineux encastré plafond ancien",
				min: 120,
				max: 220,
				unite: "€/unité",
			},
			{
				label: "Appareillage luxe laiton/fonte/porcelaine",
				min: 45,
				max: 180,
				unite: "€ surcoût/point",
			},
			{
				label: "Spots LED variateur circuit dédié",
				min: 180,
				max: 350,
				unite: "€/point",
			},
			{
				label: "Câblage réseau RJ45 Cat6/7",
				min: 150,
				max: 300,
				unite: "€/prise",
			},
			{
				label: "Restauration lustre ancien câblage renforcé",
				min: 120,
				max: 400,
				unite: "€/unité",
			},
			{
				label: "Tableau communicant LINKY posé",
				min: 1500,
				max: 3000,
				unite: "€ TTC",
			},
			{
				label: "Installation photovoltaïque 3kWc",
				min: 8000,
				max: 14000,
				unite: "€ tout compris",
			},
			{
				label: "Groupe électrogène raccordé",
				min: 3000,
				max: 8000,
				unite: "€ posé",
			},
		],
		verification:
			"Tableau seul min 1200€ TTC. Consuel obligatoire 130-200€. Réno totale avec saignées : rarement < 150€/m² HT.",
	},

	renovation_interieure: {
		label: "Rénovation intérieure complète",
		tva: 0.1,
		prixM2: { min: 700, max: 1800, unite: "€/m² TTC second œuvre complet" },
		budgetTypique: {
			min: 5000,
			max: 200000,
			description:
				"Rafraîchissement 45m² : 5-12k€. Réno complète second œuvre : 700-1800€/m²",
		},
		tauxHoraire: [
			{ min: 48, max: 62, metier: "Plaquiste / peintre" },
			{ min: 52, max: 70, metier: "Carreleur" },
			{ min: 62, max: 80, metier: "Plombier" },
			{ min: 58, max: 75, metier: "Électricien" },
		],
		postesObligatoires: [
			"Dépose + démolition",
			"Évacuation déchets (benne)",
			"Préparation supports (ragréage, enduits)",
			"Revêtements sol",
			"Revêtements murs",
			"Plafonds",
			"Finitions",
			"Nettoyage chantier",
		],
		postesOptionnels: [
			"Redistribution cloisons",
			"Mise aux normes élec",
			"Rénovation plomberie",
			"Isolation",
			"Menuiseries intérieures",
		],
		prixUnitaires: [
			{ label: "Dépose carrelage sol", min: 20, max: 45, unite: "€/m²" },
			{ label: "Ragréage autonivelant", min: 25, max: 55, unite: "€/m²" },
			{ label: "Parquet stratifié posé", min: 35, max: 80, unite: "€/m²" },
			{ label: "Carrelage sol 60x60 posé", min: 60, max: 130, unite: "€/m²" },
			{ label: "Peinture murs 2 couches", min: 20, max: 45, unite: "€/m²" },
			{
				label: "Cloison placo simple fournie posée",
				min: 45,
				max: 75,
				unite: "€/m²",
			},
			{ label: "Faux plafond placo", min: 45, max: 80, unite: "€/m²" },
			{
				label: "Porte intérieure fournie posée",
				min: 450,
				max: 1200,
				unite: "€/unité",
			},
			{
				label: "Ouverture mur porteur IPN + bureau études",
				min: 3500,
				max: 8000,
				unite: "€/unité",
			},
			{
				label: "Dépose cloison brique/plâtre + évacuation",
				min: 35,
				max: 70,
				unite: "€/m²",
			},
			{
				label: "Benne 8m³ évacuation déchets",
				min: 600,
				max: 1200,
				unite: "€/unité",
			},
			{
				label: "Isolation phonique sous parquet",
				min: 25,
				max: 55,
				unite: "€/m²",
			},
			{
				label: "Faux plafond acoustique sur suspentes",
				min: 55,
				max: 95,
				unite: "€/m²",
			},
			{
				label: "Parquet massif point de Hongrie posé",
				min: 120,
				max: 250,
				unite: "€/m²",
			},
			{ label: "Moulures plâtre restaurées", min: 80, max: 200, unite: "€/ml" },
			{
				label: "Ravalement intérieur pierre apparente",
				min: 60,
				max: 150,
				unite: "€/m²",
			},
		],
		verification:
			"Rafraîchissement peinture seule : 150-300€/m². Réno complète second œuvre : min 700€/m² TTC.",
	},

	amenagement_exterieur: {
		label: "Aménagement extérieur / Terrasse / Allée",
		tva: 0.2,
		budgetTypique: {
			min: 2000,
			max: 25000,
			description:
				"Terrasse bois 20m² : 3-6k€. Carrelage 30m² : 4-10k€. Allée 80m² : 3-8k€",
		},
		tauxHoraire: [
			{ min: 48, max: 65, metier: "Maçon paysagiste" },
			{ min: 52, max: 68, metier: "Carreleur extérieur" },
			{ min: 45, max: 62, metier: "Menuisier bois" },
		],
		postesObligatoires: [
			"Décaissement + préparation sol",
			"Lit de sable ou béton",
			"Fourniture + pose revêtement",
			"Finitions",
		],
		postesOptionnels: [
			"Drainage",
			"Éclairage extérieur",
			"Clôture / portail",
			"Mobilier béton",
		],
		prixUnitaires: [
			{
				label: "Terrasse bois composite posée",
				min: 80,
				max: 180,
				unite: "€/m²",
			},
			{
				label: "Terrasse bois naturel posée",
				min: 90,
				max: 200,
				unite: "€/m²",
			},
			{
				label: "Terrasse carrelage grès cérame",
				min: 80,
				max: 160,
				unite: "€/m²",
			},
			{ label: "Allée béton désactivé", min: 70, max: 130, unite: "€/m²" },
			{ label: "Allée pavés autobloquants", min: 60, max: 120, unite: "€/m²" },
			{ label: "Allée gravillons stabilisés", min: 30, max: 70, unite: "€/m²" },
			{
				label: "Clôture panneaux rigides alu posée",
				min: 80,
				max: 180,
				unite: "€/ml",
			},
			{
				label: "Décaissement terre évacuation incluse",
				min: 45,
				max: 95,
				unite: "€/m³",
			},
			{ label: "Dalle béton armé 12cm", min: 85, max: 160, unite: "€/m²" },
			{
				label: "Muret soutènement parpaings enduit 2F",
				min: 180,
				max: 350,
				unite: "€/ml",
			},
			{
				label: "Portail coulissant motorisé posé",
				min: 2500,
				max: 6000,
				unite: "€ tout compris",
			},
			{
				label: "Éclairage extérieur LED encastré sol",
				min: 150,
				max: 350,
				unite: "€/unité",
			},
			{
				label: "Pergola alu autoportante 20m²",
				min: 5000,
				max: 12000,
				unite: "€ posée",
			},
			{
				label: "Piscine coque 8x4m posée",
				min: 18000,
				max: 35000,
				unite: "€ tout compris",
			},
		],
		verification:
			"Terrasse bois/carrelage : min 80€/m² TTC. Ne pas oublier décaissement 20-40€/m³.",
		permis: "Déclaration préalable si > 20m² en zone PLU réglementée.",
	},

	peinture: {
		label: "Peinture intérieure / Décoration",
		tva: 0.1,
		prixM2: { min: 18, max: 80, unite: "€/m² TTC murs 2 couches" },
		budgetTypique: {
			min: 1500,
			max: 15000,
			description: "Appart 60m² : 3000-6000€. Maison 100m² : 5000-12000€",
		},
		tauxHoraire: [
			{ min: 45, max: 62, metier: "Peintre décorateur" },
			{ min: 50, max: 65, metier: "Chef d'équipe peintre" },
		],
		postesObligatoires: [
			"Protection sols + meubles",
			"Rebouchage + ponçage",
			"Sous-couche / primaire",
			"Peinture 2 couches min",
			"Nettoyage chantier",
		],
		postesOptionnels: [
			"Papier peint",
			"Enduit chaux ou décoratif",
			"Plafond",
			"Boiseries",
			"Ragréage murs",
		],
		prixUnitaires: [
			{
				label: "Peinture murs 2 couches standard",
				min: 18,
				max: 35,
				unite: "€/m²",
			},
			{ label: "Peinture plafond 2 couches", min: 20, max: 40, unite: "€/m²" },
			{
				label: "Peinture boiseries porte + encadrement",
				min: 120,
				max: 300,
				unite: "€/unité",
			},
			{ label: "Papier peint posé", min: 30, max: 80, unite: "€/m²" },
			{ label: "Enduit de lissage murs", min: 15, max: 35, unite: "€/m²" },
			{
				label: "Entoilage voile de verre anti-fissure",
				min: 25,
				max: 45,
				unite: "€/m²",
			},
			{
				label: "Lessivage + peinture moulures",
				min: 18,
				max: 40,
				unite: "€/ml",
			},
			{
				label: "Peinture radiateur fonte (dépose + sablage)",
				min: 150,
				max: 350,
				unite: "€/unité",
			},
			{
				label: "Ponçage + vitrification parquet 3 couches",
				min: 35,
				max: 65,
				unite: "€/m²",
			},
			{
				label: "Enduit ratissage complet murs à neuf",
				min: 25,
				max: 50,
				unite: "€/m²",
			},
			{
				label: "Béton ciré sol 30m²",
				min: 2500,
				max: 5000,
				unite: "€ tout compris",
			},
			{ label: "Badigeon chaux murs", min: 20, max: 45, unite: "€/m²" },
			{ label: "Tadelakt salle de bain", min: 80, max: 180, unite: "€/m²" },
		],
		verification:
			"Peinture seule murs + plafond : 18-40€/m². Maison 100m² : min 3000€ TTC.",
	},

	cheminee: {
		label: "Cheminée / Insert / Poêle",
		tva: 0.1,
		budgetTypique: {
			min: 1500,
			max: 12000,
			description:
				"Vitre insert : 200-400€. Insert complet : 3-6k€. Poêle granulés : 5-12k€",
		},
		tauxHoraire: [
			{ min: 55, max: 72, metier: "Fumiste / Installateur" },
			{ min: 45, max: 60, metier: "Maçon (habillage)" },
		],
		postesObligatoires: [
			"Vérification + ramonage conduit",
			"Fourniture + pose équipement",
			"Raccordement conduit fumée",
			"Test étanchéité + mise en service",
		],
		postesOptionnels: [
			"Tubage inox flexible 150-250€/ml",
			"Habillage maçonné ou bois",
			"Thermostat / régulation",
			"Trappe de visite",
		],
		prixUnitaires: [
			{
				label: "Vitre céramique insert fournie posée",
				min: 150,
				max: 400,
				unite: "€/unité",
			},
			{
				label: "Joint étanchéité porte insert",
				min: 30,
				max: 80,
				unite: "€/unité",
			},
			{
				label: "Insert bois classique posé",
				min: 2500,
				max: 5000,
				unite: "€ tout compris",
			},
			{
				label: "Insert bois haut rendement posé",
				min: 4000,
				max: 8000,
				unite: "€ tout compris",
			},
			{
				label: "Poêle à granulés posé",
				min: 4500,
				max: 12000,
				unite: "€ tout compris",
			},
			{ label: "Tubage inox flexible posé", min: 150, max: 250, unite: "€/ml" },
			{ label: "Ramonage conduit", min: 80, max: 150, unite: "€/unité" },
			{
				label: "Cheminée à foyer ouvert maçonnée",
				min: 3000,
				max: 8000,
				unite: "€ tout compris",
			},
			{
				label: "Conduit de fumée double paroi inox neuf",
				min: 200,
				max: 400,
				unite: "€/ml",
			},
		],
		verification:
			"Vitre seule : 150-400€ TTC posée. Insert complet : min 2500€ TTC.",
	},

	reparation: {
		label: "Réparation / Remplacement ponctuel",
		tva: 0.1,
		budgetTypique: {
			min: 80,
			max: 1500,
			description: "Petite réparation (robinet, serrure, vitre...)",
		},
		tauxHoraire: [{ min: 45, max: 65, metier: "Artisan multi-métiers" }],
		postesObligatoires: [
			"Diagnostic + dépose élément défectueux",
			"Fourniture + pose nouvel élément",
			"Test + vérification",
		],
		postesOptionnels: ["Déplacement / mise en service"],
		prixUnitaires: [
			{ label: "Remplacement robinet", min: 150, max: 350, unite: "€ posé" },
			{ label: "Remplacement serrure", min: 150, max: 400, unite: "€ posée" },
			{
				label: "Remplacement vitre simple",
				min: 80,
				max: 300,
				unite: "€ posée",
			},
			{
				label: "Débouchage canalisation",
				min: 150,
				max: 400,
				unite: "€ forfait",
			},
		],
		verification:
			"Max 1500€ TTC. Dépasse 1500€ pour réparation simple = vérifier sur-dimensionnement.",
	},

	chauffage: {
		label: "Chauffage",
		tva: 0.055,
		budgetTypique: {
			min: 1500,
			max: 22000,
			description:
				"Radiateur : 300-800€. Chaudière gaz : 4-7k€. PAC Air/Eau : 12-22k€",
		},
		tauxHoraire: [
			{ min: 55, max: 75, metier: "Chauffagiste RGE" },
			{ min: 45, max: 65, metier: "Électricien (radiateurs)" },
		],
		postesObligatoires: [
			"Dépose + vidange circuit",
			"Fourniture + pose générateur",
			"Raccordements hydrauliques + élec",
			"Mise en service + certificat",
		],
		postesOptionnels: [
			"Désembouage réseau",
			"Thermostat connecté",
			"Remplacement radiateurs / vannes",
		],
		prixUnitaires: [
			{
				label: "PAC Air/Eau posée tout compris",
				min: 12000,
				max: 20000,
				unite: "€",
			},
			{
				label: "Chaudière gaz condensation posée",
				min: 3500,
				max: 6500,
				unite: "€",
			},
			{ label: "Radiateur inertie posé", min: 450, max: 950, unite: "€/unité" },
			{
				label: "Désembouage réseau ≤10 radiateurs",
				min: 450,
				max: 850,
				unite: "€ forfait",
			},
			{
				label: "Plancher chauffant électrique 30m²",
				min: 1500,
				max: 3000,
				unite: "€ tout compris",
			},
			{
				label: "Pompe à chaleur géothermique",
				min: 18000,
				max: 35000,
				unite: "€ tout compris",
			},
			{
				label: "Poêle à bois double combustion posé",
				min: 3000,
				max: 7000,
				unite: "€ tout compris",
			},
		],
		verification:
			"PAC Air/Eau : min 12k€. Vérifier isolation du logement avant.",
	},

	climatisation: {
		label: "Climatisation",
		tva: 0.1,
		budgetTypique: {
			min: 2500,
			max: 15000,
			description: "Mono-split : 2-4k€. Multi-split 3 pièces : 6-9k€",
		},
		tauxHoraire: [{ min: 60, max: 85, metier: "Frigoriste / Installateur" }],
		postesObligatoires: [
			"Installation unités intérieure(s) + groupe extérieur",
			"Tirage au vide + mise en service (pro certifié)",
			"Liaisons frigorifiques + évacuation condensats",
		],
		prixUnitaires: [
			{
				label: "Clim Mono-split posée",
				min: 2200,
				max: 3800,
				unite: "€ tout compris",
			},
			{
				label: "Clim Bi-split posée",
				min: 4500,
				max: 6500,
				unite: "€ tout compris",
			},
			{
				label: "Mise en service seule",
				min: 250,
				max: 500,
				unite: "€ forfait",
			},
			{
				label: "Clim tri-split posée",
				min: 6500,
				max: 10000,
				unite: "€ tout compris",
			},
			{
				label: "Gainable centralisé posé",
				min: 8000,
				max: 18000,
				unite: "€ tout compris",
			},
		],
		verification: "Vérifier puissance BTU adaptée à la surface.",
	},

	revetement_sol: {
		label: "Revêtement de sol",
		tva: 0.1,
		budgetTypique: {
			min: 1200,
			max: 8000,
			description: "Stratifié 30m² : 1500-3000€. Carrelage 30m² : 3000-6000€",
		},
		tauxHoraire: [{ min: 48, max: 68, metier: "Solier / Carreleur" }],
		postesObligatoires: [
			"Préparation support (nettoyage, primaire)",
			"Fourniture + pose revêtement",
			"Plinthes + seuils",
		],
		postesOptionnels: [
			"Ragréage autolissant",
			"Dépose + évacuation ancien revêtement",
			"Sous-couche phonique",
		],
		prixUnitaires: [
			{
				label: "Parquet stratifié fourni posé",
				min: 45,
				max: 85,
				unite: "€/m²",
			},
			{
				label: "Parquet contrecollé fourni posé",
				min: 90,
				max: 160,
				unite: "€/m²",
			},
			{
				label: "Carrelage grès cérame fourni posé",
				min: 85,
				max: 180,
				unite: "€/m²",
			},
			{ label: "Ragréage jusqu'à 5mm", min: 20, max: 35, unite: "€/m²" },
			{ label: "Béton ciré sol posé", min: 80, max: 160, unite: "€/m²" },
			{
				label: "Carrelage imitation marbre grand format",
				min: 120,
				max: 250,
				unite: "€/m²",
			},
			{ label: "Moquette fournie posée", min: 25, max: 60, unite: "€/m²" },
			{ label: "Linoléum/vinyle posé", min: 30, max: 70, unite: "€/m²" },
		],
		verification: "Carrelage grand format > 60x60 = surcoût de pose important.",
	},

	serrurerie: {
		label: "Serrurerie",
		tva: 0.1,
		budgetTypique: {
			min: 150,
			max: 3500,
			description: "Cylindre : 150-300€. Porte blindée : 2500-4500€",
		},
		tauxHoraire: [{ min: 60, max: 90, metier: "Serrurier" }],
		prixUnitaires: [
			{
				label: "Remplacement cylindre standard",
				min: 140,
				max: 280,
				unite: "€ posé",
			},
			{ label: "Serrure 3 points A2P", min: 550, max: 1200, unite: "€ posée" },
			{
				label: "Porte blindée BP1 fournie posée",
				min: 2400,
				max: 4200,
				unite: "€ tout compris",
			},
			{
				label: "Rideau métallique motorisé posé",
				min: 3000,
				max: 7000,
				unite: "€ tout compris",
			},
			{
				label: "Portillon sécurisé alu posé",
				min: 800,
				max: 2000,
				unite: "€ tout compris",
			},
		],
		verification: "Urgence : majoration 30-50% sur MO et déplacement.",
	},

	assainissement: {
		label: "Assainissement",
		tva: 0.1,
		budgetTypique: {
			min: 3000,
			max: 15000,
			description: "Raccordement égout : 3-6k€. Fosse toutes eaux : 8-12k€",
		},
		tauxHoraire: [{ min: 55, max: 75, metier: "Terrassier / Canalisateur" }],
		prixUnitaires: [
			{
				label: "Raccordement Tout-à-l'égout",
				min: 3500,
				max: 7000,
				unite: "€ forfait",
			},
			{
				label: "Micro-station 5-6 EH posée",
				min: 9000,
				max: 14000,
				unite: "€ tout compris",
			},
			{ label: "Pompe de relevage", min: 1200, max: 2500, unite: "€ posée" },
			{
				label: "Fosse septique toutes eaux 3000L",
				min: 6000,
				max: 10000,
				unite: "€ tout compris",
			},
			{
				label: "Filtre à sable vertical drainé",
				min: 5000,
				max: 9000,
				unite: "€ tout compris",
			},
		],
		verification:
			"Vérifier conformité SPANC. Étude de sol souvent obligatoire.",
	},

	demolition: {
		label: "Démolition",
		tva: 0.1,
		budgetTypique: {
			min: 500,
			max: 10000,
			description: "Cloison : 20-40€/m². Mur porteur : 2000-6000€",
		},
		tauxHoraire: [{ min: 50, max: 70, metier: "Maçon / Démolisseur" }],
		postesObligatoires: [
			"Protection chantier + zones conservées",
			"Étaiement si nécessaire",
			"Évacuation + frais déchetterie",
		],
		prixUnitaires: [
			{ label: "Démolition cloison légère", min: 25, max: 55, unite: "€/m²" },
			{
				label: "Ouverture mur porteur avec IPN",
				min: 2500,
				max: 6500,
				unite: "€ forfait",
			},
			{ label: "Benne gravats 8m³", min: 450, max: 750, unite: "€/benne" },
			{
				label: "Désamiantage avant démolition",
				min: 50,
				max: 150,
				unite: "€/m²",
			},
			{ label: "Démolition plancher bois", min: 30, max: 60, unite: "€/m²" },
		],
		verification: "Mur porteur : exiger étude BE + assurance décennale.",
	},

	charpente: {
		label: "Charpente",
		tva: 0.1,
		budgetTypique: {
			min: 2000,
			max: 30000,
			description: "Réparation : 2-5k€. Charpente neuve : 150-250€/m²",
		},
		tauxHoraire: [{ min: 58, max: 75, metier: "Charpentier" }],
		prixUnitaires: [
			{
				label: "Charpente fermette fournie posée",
				min: 140,
				max: 210,
				unite: "€/m² sol",
			},
			{
				label: "Charpente traditionnelle fournie posée",
				min: 190,
				max: 320,
				unite: "€/m² sol",
			},
			{
				label: "Traitement bois curatif/préventif",
				min: 25,
				max: 55,
				unite: "€/m²",
			},
			{
				label: "Remplacement pannes + chevrons 30m²",
				min: 2500,
				max: 5000,
				unite: "€ tout compris",
			},
			{
				label: "Création ouverture charpente Velux",
				min: 400,
				max: 900,
				unite: "€/unité",
			},
		],
		verification:
			"État des bois (termites, humidité) conditionne tout projet toiture.",
	},

	platerie_cloisons: {
		label: "Plâtrerie / Cloisons",
		tva: 0.1,
		budgetTypique: {
			min: 800,
			max: 8000,
			description: "Cloison 10m² : 500-1000€. Plafond 30m² : 2000-4000€",
		},
		tauxHoraire: [{ min: 48, max: 65, metier: "Plaquiste / Jointeur" }],
		prixUnitaires: [
			{
				label: "Cloison placostil fournie posée",
				min: 45,
				max: 90,
				unite: "€/m²",
			},
			{
				label: "Doublage thermique placo + isolant",
				min: 55,
				max: 110,
				unite: "€/m²",
			},
			{ label: "Faux-plafond sur ossature", min: 50, max: 100, unite: "€/m²" },
			{
				label: "Cloison phonique double plaque BA13",
				min: 75,
				max: 130,
				unite: "€/m²",
			},
			{
				label: "Enduit plâtre traditionnel projeté",
				min: 25,
				max: 50,
				unite: "€/m²",
			},
		],
		verification: "Finition soignée (bandes à joint) prend du temps.",
	},

	domotique_securite: {
		label: "Domotique / Sécurité",
		tva: 0.2,
		budgetTypique: {
			min: 800,
			max: 8000,
			description: "Alarme : 1-3k€. Maison connectée complète : 5-10k€",
		},
		tauxHoraire: [{ min: 55, max: 80, metier: "Électricien / Domoticien" }],
		prixUnitaires: [
			{
				label: "Installation alarme sans fil forfait",
				min: 1200,
				max: 2800,
				unite: "€ posée",
			},
			{ label: "Caméra IP extérieure", min: 350, max: 750, unite: "€ posée" },
			{
				label: "Pack pilotage chauffage/volets",
				min: 1500,
				max: 4000,
				unite: "€ tout compris",
			},
			{
				label: "Interphone vidéo IP posé",
				min: 500,
				max: 1500,
				unite: "€ tout compris",
			},
			{
				label: "Motorisation volets roulants par pièce",
				min: 300,
				max: 700,
				unite: "€/unité",
			},
		],
		verification: "Attention compatibilité protocoles (Zigbee, Matter...).",
	},

	vitrerie: {
		label: "Vitrerie / Miroiterie",
		tva: 0.1,
		budgetTypique: {
			min: 80,
			max: 3000,
			description: "Vitre simple à verrière sur mesure",
		},
		tauxHoraire: [{ min: 50, max: 75, metier: "Miroitier / Vitrier" }],
		postesObligatoires: [
			"Dépose + évacuation ancien vitrage",
			"Fourniture + pose nouveau vitrage",
			"Jointoiement + étanchéité",
		],
		postesOptionnels: [
			"Remplacement joint / parclose",
			"Film sécurité / anti-UV",
			"Vitrage feuilleté ou trempé",
		],
		prixUnitaires: [
			{ label: "Vitre simple float ≤1m²", min: 80, max: 200, unite: "€ posée" },
			{
				label: "Vitre céramique insert cheminée",
				min: 120,
				max: 350,
				unite: "€ posée",
			},
			{
				label: "Double vitrage thermique",
				min: 150,
				max: 400,
				unite: "€/m² posé",
			},
			{
				label: "Vitrage feuilleté sécurité",
				min: 200,
				max: 500,
				unite: "€/m² posé",
			},
			{ label: "Miroir sur mesure posé", min: 150, max: 600, unite: "€ posé" },
			{
				label: "Verrière intérieure acier/verre",
				min: 1500,
				max: 5000,
				unite: "€ posée",
			},
			{
				label: "Parclose + joint remplacement",
				min: 30,
				max: 80,
				unite: "€/ml",
			},
			{
				label: "Claustra verre dépoli sur mesure",
				min: 300,
				max: 800,
				unite: "€/m² posé",
			},
			{
				label: "Vitrage anti-effraction P4A",
				min: 350,
				max: 700,
				unite: "€/m² posé",
			},
		],
		verification: "Vitre < 1m² : 80-250€ TTC. Verrière : min 1500€.",
	},

	amenagement_combles: {
		label: "Aménagement de combles",
		tva: 0.1,
		prixM2: { min: 800, max: 1800, unite: "€/m² TTC aménagement complet" },
		budgetTypique: {
			min: 15000,
			max: 80000,
			description:
				"Combles perdus isolation seule : 2-5k€. Aménagement complet avec velux, cloisons, élec : 15-80k€",
		},
		tauxHoraire: [
			{ min: 45, max: 65, metier: "Charpentier / Menuisier" },
			{ min: 40, max: 60, metier: "Plaquiste / Isolateur" },
			{ min: 50, max: 75, metier: "Électricien" },
		],
		postesObligatoires: [
			"Vérification charpente + renforcement",
			"Isolation rampants + plancher",
			"Création accès (escalier / trappe)",
			"Revêtement sol",
			"Électricité éclairage + prises",
		],
		postesOptionnels: [
			"Velux / fenêtres de toit",
			"Cloisons (chambres, dressing)",
			"SDB ou WC",
			"VMC / climatisation",
			"Bardage / lambris rampants",
		],
		prixUnitaires: [
			{
				label: "Isolation rampants laine de verre fournie posée",
				min: 35,
				max: 80,
				unite: "€/m²",
			},
			{
				label: "Isolation sol combles soufflée",
				min: 20,
				max: 50,
				unite: "€/m²",
			},
			{
				label: "Velux standard fourni posé",
				min: 1200,
				max: 2500,
				unite: "€/unité",
			},
			{
				label: "Velux toit plat fourni posé",
				min: 2000,
				max: 4000,
				unite: "€/unité",
			},
			{ label: "Escalier escamotable posé", min: 800, max: 2000, unite: "€" },
			{
				label: "Escalier fixe quart tournant posé",
				min: 2500,
				max: 6000,
				unite: "€",
			},
			{ label: "Plancher OSB fourni posé", min: 30, max: 60, unite: "€/m²" },
			{
				label: "Cloison placo rampant fournie posée",
				min: 80,
				max: 150,
				unite: "€/m²",
			},
			{
				label: "Habillage lambris PVC rampants",
				min: 25,
				max: 55,
				unite: "€/m²",
			},
		],
		permis:
			"SHON > 20m² : déclaration préalable. > 40m² zone PLU : permis de construire.",
		verification:
			"Combles complets : min 800€/m² TTC. Hauteur sous faîtage min 1m80 pour aménager.",
	},
};

// ============================================================
// FONCTIONS D'INJECTION DANS LE PROMPT
// ============================================================

export const getSingleWorkTypeInstruction = (
	workType?: string,
	coefficientTarif: number = 1.0,
	surface?: number,
	standing?: "BAS" | "STANDARD" | "LUXE",
): string => {
	if (!workType) return "";

	const pricing = workTypePricing[workType];
	if (!pricing) return "";

	const coef = coefficientTarif;

	// Cibles budget par standing
	const budgetBas = Math.round(pricing.budgetTypique.min * coef * 0.85);
	const budgetStandard = Math.round(pricing.budgetTypique.min * coef * 1.1);
	const budgetLuxe = Math.round(pricing.budgetTypique.max * coef);

	// Cible active selon standing
	const standingActif = standing || "STANDARD";
	const budgetCible =
		standingActif === "LUXE"
			? budgetLuxe
			: standingActif === "BAS"
				? budgetBas
				: budgetStandard;

	const lines = [
		`## DATA: ${workType.toUpperCase()} (${pricing.label})`,
		`TVA: ${(pricing.tva * 100).toFixed(1)}%`,
		`STANDING_PRICE: BAS=${budgetBas}€ | STANDARD=${budgetStandard}€ | LUXE=${budgetLuxe}€ TTC`,
		`⚠️ BUDGET CIBLE (${standingActif}): ${budgetCible}€ TTC. Ne pas dépasser sans raison justifiée.`,
		`MO (Labor): ${pricing.tauxHoraire.map((t) => `${t.metier}:${Math.round(t.min * coef)}-${Math.round(t.max * coef)}€/h`).join(" | ")}`,
		`MANDATORY (postes de référence, adapter à la demande — ne pas tous inclure): ${pricing.postesObligatoires?.join(", ")}`,
		pricing.postesOptionnels?.length
			? `OPTIONAL (inclure SEULEMENT si explicitement demandé): ${pricing.postesOptionnels.join(", ")}`
			: "",
		`PU (Units): ${pricing.prixUnitaires?.map((pu) => `${pu.label}:${Math.round(pu.min * coef)}-${Math.round(pu.max * coef)}${pu.unite}`).join(" | ")}`,
		`CHECK: ${pricing.verification}`,
	].filter(Boolean);

	if (surface && pricing.prixM2) {
		const min = Math.round(surface * pricing.prixM2.min * coef);
		const max = Math.round(surface * pricing.prixM2.max * coef);
		lines.push(
			`SURFACE_CHECK (${surface}m²): Budget cible ${min}€-${max}€ TTC.`,
			`⚠️ CONTRAINTE ABSOLUE: Total TTC entre ${min}€ et ${max}€. Sélectionner uniquement les postes nécessaires à la demande. Ne pas tout inclure.`,
		);
	}

	return lines.join("\n");
};

export const getRepairTypeInstructions = (
	workType: string,
	coefficientTarif: number = 1.0,
): string => {
	const pricing = workTypePricing[workType];
	if (!pricing) return "";
	const coef = coefficientTarif;

	return [
		`### REPAIR: ${pricing.label} (TVA ${(pricing.tva * 100).toFixed(1)}%)`,
		`MO: ${pricing.tauxHoraire.map((t) => `${t.metier}:${Math.round(t.min * coef)}-${Math.round(t.max * coef)}€/h`).join(" | ")}`,
		`PU: ${pricing.prixUnitaires?.map((pu) => `${pu.label}:${Math.round(pu.min * coef)}-${Math.round(pu.max * coef)}${pu.unite}`).join(" | ")}`,
	].join("\n");
};

export const getWorkTypeInstructions = (
	workTypes: string[],
	coefficientTarif: number = 1.0,
	surface?: number,
	standing?: "BAS" | "STANDARD" | "LUXE",
): string => {
	if (!workTypes.length) return "";

	const instructions = workTypes
		.map((wt) =>
			getSingleWorkTypeInstruction(wt, coefficientTarif, surface, standing),
		)
		.join("\n\n");

	return instructions;
};

export const getQuoteMarketRange = (
	workTypes: Array<{ workType: string }>,
	coefficientTarif: number = 1.0,
): Array<{
	workType: string;
	prixUnitaires: Array<{
		label: string;
		min: number;
		max: number;
		unite: string;
	}>;
	verification: string | null;
	coefficientTarif: number;
}> => {
	return workTypes
		.map((w) => {
			const pricing =
				workTypePricing[w.workType as keyof typeof workTypePricing];
			if (!pricing) return null;

			return {
				workType: w.workType,
				prixUnitaires:
					pricing.prixUnitaires?.map((pu) => ({
						...pu,
						min: Math.round(pu.min * coefficientTarif),
						max: Math.round(pu.max * coefficientTarif),
					})) ?? [],
				verification: pricing.verification ?? null,
				coefficientTarif,
			};
		})
		.filter(Boolean) as Array<{
		workType: string;
		prixUnitaires: Array<{
			label: string;
			min: number;
			max: number;
			unite: string;
		}>;
		verification: string | null;
		coefficientTarif: number;
	}>;
};

export const AVAILABLE_WORKTYPES = [
	"amenagement_interieur",
	"extension",
	"salle_de_bain",
	"toiture",
	"facade",
	"menuiserie",
	"isolation",
	"cuisine",
	"electricite",
	"plomberie",
	"gros_oeuvre",
	"amenagement_exterieur",
	"peinture",
	"renovation_interieure",
	"cheminee",
	"chauffage",
	"climatisation",
	"revetement_sol",
	"serrurerie",
	"assainissement",
	"domotique_securite",
	"demolition",
	"charpente",
	"platerie_cloisons",
	"vitrerie",
	"amenagement_combles",
] as const;

export type WorkType = (typeof AVAILABLE_WORKTYPES)[number];

export const isWorkType = (value: string): value is WorkType => {
	return AVAILABLE_WORKTYPES.includes(value as WorkType);
};

export const WORKTYPES_FR: Record<WorkType, string> = {
	amenagement_interieur: "aménagement intérieur",
	extension: "extension",
	salle_de_bain: "salle de bain",
	toiture: "toiture",
	facade: "façade",
	menuiserie: "menuiseries extérieures",
	isolation: "isolation thermique",
	cuisine: "cuisine",
	electricite: "électricité",
	plomberie: "plomberie",
	gros_oeuvre: "gros œuvre",
	amenagement_exterieur: "aménagement extérieur",
	peinture: "peinture",
	renovation_interieure: "rénovation intérieure",
	cheminee: "cheminée",
	chauffage: "chauffage",
	climatisation: "climatisation",
	revetement_sol: "revêtement de sol",
	serrurerie: "serrurerie",
	assainissement: "assainissement",
	domotique_securite: "domotique / sécurité",
	demolition: "démolition",
	charpente: "charpente",
	platerie_cloisons: "plâtrerie / cloisons",
	vitrerie: "vitrerie",
	amenagement_combles: "aménagement de combles",
};
