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
	tvaRaison: string;
	prixM2?: { min: number; max: number; unite: string };
	budgetTypique: { min: number; max: number; description: string };
	tauxHoraire: { min: number; max: number; metier: string }[];
	postesObligatoires: string[];
	postesOptionnels?: string[];
	prixUnitaires?: { label: string; min: number; max: number; unite: string }[];
	verification: string;
	permis?: string;
}

export const workTypePricing: Record<string, WorkTypePrice> = {
	// ─────────────────────────────────────────────
	// EXTENSION / VÉRANDA / SAS
	// TVA 20% construction neuve, 10% si accolement à logement > 2 ans < 20m²
	// ─────────────────────────────────────────────
	extension: {
		label: "Extension / Véranda / Sas",
		tva: 0.2,
		tvaRaison:
			"Construction neuve — 10% possible si extension < 20m² accolée à logement > 2 ans",
		prixM2: {
			min: 1500,
			max: 3500,
			unite: "€/m² TTC tous corps d'état inclus (hors VRD)",
		},
		budgetTypique: {
			min: 25000,
			max: 80000,
			description:
				"Extension ossature bois ou maçonnerie 15-30m², hors cuisine/SDB",
		},
		tauxHoraire: [
			{ min: 52, max: 68, metier: "Maçon" },
			{ min: 55, max: 72, metier: "Charpentier" },
			{ min: 62, max: 80, metier: "Menuisier alu/PVC" },
			{ min: 55, max: 68, metier: "Couvreur" },
			{ min: 58, max: 75, metier: "Plaquiste" },
		],
		postesObligatoires: [
			"Terrassement et fondations (semelles filantes ou dalle béton armé)",
			"Élévation murs (maçonnerie, ossature bois ou métal)",
			"Charpente et couverture (tuiles, bac acier, toiture terrasse...)",
			"Menuiseries extérieures (baie vitrée, fenêtres, porte)",
			"Étanchéité raccordement façade existante (solin, bande d'étanchéité)",
			"Isolation (murs, sol, toiture) conforme RE2020",
			"Placo intérieur + peinture",
			"Revêtement sol",
			"Évacuation eaux pluviales (gouttières, regard)",
			"Évacuation des déchets de chantier",
		],
		postesOptionnels: [
			"Électricité (tableau divisionnaire, prises, éclairage)",
			"Chauffage (radiateur, plancher chauffant)",
			"Plomberie si salle d'eau intégrée",
			"Volets roulants / pergola bioclimatique",
			"Bardage extérieur",
		],
		prixUnitaires: [
			{ label: "Terrassement manuel", min: 50, max: 90, unite: "€/m³" },
			{ label: "Dalle béton armé 15cm", min: 100, max: 180, unite: "€/m²" },
			{
				label: "Ossature bois 145mm + isolation",
				min: 180,
				max: 320,
				unite: "€/m² mur",
			},
			{
				label: "Baie vitrée alu coulissante 2 vantaux",
				min: 1800,
				max: 4500,
				unite: "€ posée",
			},
			{
				label: "Toiture terrasse étanchéité bitumineuse",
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
			{
				label: "Étude de sol G2 (obligatoire pour assurance dommage-ouvrage)",
				min: 1200,
				max: 2500,
				unite: "€ forfait",
			},
			{
				label: "Ouverture mur porteur extérieur (liaison maison/extension)",
				min: 4000,
				max: 12000,
				unite: "€ tout compris",
			},
			{
				label: "Raccordement réseaux (EDF, Eau, Telecom) depuis l'existant",
				min: 1500,
				max: 4500,
				unite: "€ forfait",
			},
		],
		verification:
			"1500 à 3500€/m² TTC tous corps d'état. Pour 20m², prévoir 30 000–70 000€. Un devis < 1500€/m² signifie que le second œuvre (isolation, placo, sol, élec) est absent.",
		permis:
			"Déclaration préalable obligatoire. Permis de construire si surface > 20m² ou si total > 40m² après extension.",
	},

	// ─────────────────────────────────────────────
	// SALLE DE BAIN
	// TVA 10% rénovation standard
	// ─────────────────────────────────────────────
	salle_de_bain: {
		label: "Salle de bain",
		tva: 0.1,
		tvaRaison: "Rénovation standard logement > 2 ans",
		prixM2: { min: 1200, max: 3000, unite: "€/m² TTC rénovation complète" },
		budgetTypique: {
			min: 7000,
			max: 30000,
			description:
				"SDB complète 5-8m² dépose + réfection totale (milieu de gamme)",
		},
		tauxHoraire: [
			{ min: 55, max: 72, metier: "Carreleur" },
			{ min: 62, max: 80, metier: "Plombier" },
			{ min: 58, max: 72, metier: "Électricien" },
			{ min: 40, max: 52, metier: "Manœuvre" },
		],
		postesObligatoires: [
			"Dépose complète (équipements, carrelage, faïence) + évacuation",
			"Étanchéité SPEC/SEL zone douche (norme DTU 52.2, obligatoire)",
			"Plomberie (arrivées eau froide/chaude, évacuations, robinetterie)",
			"Carrelage sol (grès cérame R10 minimum)",
			"Faïence murs",
			"Sanitaires (bac douche/baignoire, lavabo, WC)",
			"Électricité NF C 15-100 zones 0/1/2 (prises, éclairage, sèche-serviettes)",
			"VMC ou aération réglementaire",
			"Finitions (joints silicone sanitaire, miroir, accessoires)",
		],
		postesOptionnels: [
			"Sèche-serviettes électrique ou eau",
			"Douche à l'italienne (nécessite niche de receveur + étanchéité renforcée)",
			"Meuble vasque suspendu haut de gamme",
			"Éclairage LED encastré IP44",
			"Receveur extra-plat ou résine",
			"WC suspendu avec bâti-support",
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
				unite: "€/unité posée",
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
				label: "Modification évacuation fonte/plomb vers PVC",
				min: 450,
				max: 1200,
				unite: "€/forfait",
			},
			{
				label: "Kit étanchéité sous carrelage (SEL/SPEC)",
				min: 25,
				max: 45,
				unite: "€/m² posé",
			},
			{
				label: "Paroi de douche verre anticalcaire",
				min: 350,
				max: 1100,
				unite: "€/unité posée",
			},
			{
				label: "Doublage cloisons BA13 Hydrofuge",
				min: 50,
				max: 85,
				unite: "€/m²",
			},
		],
		verification:
			"Minimum 1200€/m² TTC. Une SDB 5m² entièrement refaite ne peut pas être < 7000€ TTC. Si < 1000€/m², l'étanchéité ou la plomberie est certainement absente.",
	},

	// ─────────────────────────────────────────────
	// CUISINE
	// TVA 10% rénovation standard
	// ─────────────────────────────────────────────
	cuisine: {
		label: "Cuisine",
		tva: 0.1,
		tvaRaison: "Rénovation standard logement > 2 ans",
		budgetTypique: {
			min: 5000,
			max: 60000,
			description:
				"Pose seule : 1200-3000€. Milieu de gamme tout compris : 10-25k€. Haut de gamme : 30-60k€",
		},
		tauxHoraire: [
			{ min: 55, max: 72, metier: "Poseur cuisine" },
			{ min: 62, max: 80, metier: "Plombier" },
			{ min: 58, max: 72, metier: "Électricien" },
			{ min: 52, max: 68, metier: "Carreleur" },
		],
		postesObligatoires: [
			"Dépose ancienne cuisine + évacuation",
			"Plomberie (arrivées eau froide/chaude, évacuation évier, raccordement LV)",
			"Électricité (circuits dédiés four, plaques, LV, hotte, prises plan de travail)",
			"Fourniture et pose meubles bas et hauts",
			"Plan de travail (découpe évier et plaques)",
			"Crédence",
			"Finitions (plinthes, joints silicone, réglages portes/tiroirs)",
		],
		postesOptionnels: [
			"Îlot central",
			"Hotte aspirante (conduit ou recyclage)",
			"Carrelage sol",
			"Peinture murs",
			"Éclairage LED sous meubles",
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
				label: "Cuisine haut de gamme fournie posée",
				min: 25000,
				max: 60000,
				unite: "€ tout compris",
			},
			{
				label: "Plan de travail stratifié",
				min: 200,
				max: 500,
				unite: "€/ml fourni posé",
			},
			{
				label: "Plan de travail granit/quartz",
				min: 600,
				max: 1800,
				unite: "€/ml fourni posé",
			},
			{
				label: "Hotte murale inox",
				min: 300,
				max: 1500,
				unite: "€ fournie posée",
			},
			{
				label:
					"Modification complète électricité (circuits spécialisés NF C 15-100)",
				min: 1500,
				max: 3500,
				unite: "€ forfait",
			},
			{
				label: "Fond de hotte / Crédence en verre ou inox",
				min: 150,
				max: 400,
				unite: "€/ml",
			},
			{
				label: "Installation îlot central (avec électricité/évacuation)",
				min: 2500,
				max: 7000,
				unite: "€ tout compris",
			},
		],
		verification:
			"Pose seule (client fournit les meubles) : 1200–3000€. Cuisine complète bas de gamme : minimum 5000€ TTC. Une cuisine complète < 4000€ est irréaliste si l'élec et la plomberie sont incluses.",
	},

	// ─────────────────────────────────────────────
	// TOITURE / CHARPENTE
	// TVA 10% rénovation standard
	// ─────────────────────────────────────────────
	toiture: {
		label: "Toiture / Charpente",
		tva: 0.1,
		tvaRaison: "Rénovation logement > 2 ans",
		prixM2: {
			min: 150,
			max: 500,
			unite: "€/m² TTC matériaux + pose + échafaudage",
		},
		budgetTypique: {
			min: 15000,
			max: 70000,
			description:
				"Réfection complète toiture 100m² (tuiles + zinguerie + échafaudage)",
		},
		tauxHoraire: [
			{ min: 55, max: 72, metier: "Couvreur" },
			{ min: 62, max: 78, metier: "Charpentier" },
			{ min: 52, max: 65, metier: "Zingueur" },
		],
		postesObligatoires: [
			"Échafaudage fixe sécurisé (obligatoire, 25-50€/m² de façade)",
			"Dépose ancienne couverture + évacuation (benne)",
			"Inspection et traitement charpente (fongicide, insecticide)",
			"Sous-toiture écran HPV (haute perméabilité à la vapeur)",
			"Lattage / contre-lattage",
			"Nouvelle couverture (tuiles, ardoises, bac acier...)",
			"Zinguerie complète (gouttières, solins, faîtage, noues, arêtiers)",
			"Raccords cheminée(s) et lucarne(s)",
			"Évacuation des déchets (benne 10-15m³)",
		],
		postesOptionnels: [
			"Isolation en sarking (sous rampant, extérieure)",
			"Velux (900-2500€/unité posée)",
			"Nettoyage + hydrofugation toiture existante",
			"Remplacement ou renfort charpente",
			"Traitement anti-mousse",
		],
		prixUnitaires: [
			{
				label: "Tuiles terre cuite (pose incluse)",
				min: 130,
				max: 200,
				unite: "€/m²",
			},
			{
				label: "Ardoises naturelles (pose incluse)",
				min: 220,
				max: 500,
				unite: "€/m²",
			},
			{
				label: "Ardoises fibrociment (pose incluse)",
				min: 120,
				max: 180,
				unite: "€/m²",
			},
			{
				label: "Bac acier isolé (pose incluse)",
				min: 90,
				max: 180,
				unite: "€/m²",
			},
			{
				label: "Zinc joint debout (pose incluse)",
				min: 200,
				max: 400,
				unite: "€/m²",
			},
			{
				label: "Échafaudage façade",
				min: 25,
				max: 50,
				unite: "€/m² de façade",
			},
			{ label: "Gouttière zinc posée", min: 50, max: 90, unite: "€/ml" },
			{ label: "Gouttière PVC posée", min: 25, max: 45, unite: "€/ml" },
			{
				label: "Velux GGL standard posé",
				min: 900,
				max: 1800,
				unite: "€/unité",
			},
			{
				label: "Remplacement de chevron ou panne (charpente)",
				min: 80,
				max: 250,
				unite: "€/ml",
			},
			{
				label: "Abbergement de cheminée en plomb ou zinc",
				min: 450,
				max: 950,
				unite: "€/unité",
			},
			{
				label: "Habillage de dessous de toit (PVC ou Bois)",
				min: 45,
				max: 95,
				unite: "€/ml",
			},
		],
		verification:
			"Minimum 150€/m² TTC (toiture simple). Tuiles : 180-250€/m². Ardoises naturelles : 300-500€/m². L'échafaudage représente 15-25% du budget total, ne jamais l'omettre.",
	},

	// ─────────────────────────────────────────────
	// FAÇADE / RAVALEMENT
	// TVA 10% rénovation standard
	// ─────────────────────────────────────────────
	facade: {
		label: "Façade / Ravalement",
		tva: 0.1,
		tvaRaison: "Rénovation logement > 2 ans",
		prixM2: { min: 60, max: 200, unite: "€/m² TTC échafaudage inclus" },
		budgetTypique: {
			min: 8000,
			max: 40000,
			description: "Ravalement complet maison individuelle 80-150m²",
		},
		tauxHoraire: [
			{ min: 48, max: 62, metier: "Façadier" },
			{ min: 50, max: 65, metier: "Peintre façade" },
		],
		postesObligatoires: [
			"Échafaudage (obligatoire dès > 3m, 25-50€/m² de façade)",
			"Nettoyage haute pression (50-150 bars)",
			"Traitement des fissures (garnissage, bande armée si > 1mm)",
			"Enduit ou peinture de finition",
			"Finitions périphériques (appuis de fenêtres, soubassement, joints)",
		],
		postesOptionnels: [
			"Hydrofugation (traitement hydrophobe)",
			"ITE (isolation thermique extérieure) : +140-280€/m²",
			"Remplacement joints de dilatation",
			"Traitement fissures structurelles (bureau d'études)",
			"Peinture fenêtres et volets",
		],
		prixUnitaires: [
			{
				label: "Ravalement enduit monocouche projeté",
				min: 60,
				max: 100,
				unite: "€/m² échafaudage inclus",
			},
			{
				label: "Ravalement enduit à la truelle",
				min: 90,
				max: 150,
				unite: "€/m² échafaudage inclus",
			},
			{
				label: "Peinture façade 2 couches",
				min: 40,
				max: 80,
				unite: "€/m² échafaudage inclus",
			},
			{
				label: "ITE polystyrène + enduit",
				min: 140,
				max: 220,
				unite: "€/m² posé",
			},
			{
				label: "ITE laine de roche + enduit",
				min: 160,
				max: 280,
				unite: "€/m² posé",
			},
			{ label: "Hydrofugation seule", min: 15, max: 30, unite: "€/m²" },
			{
				label: "Échafaudage tubulaire",
				min: 25,
				max: 50,
				unite: "€/m² de façade",
			},
			{
				label: "Taxe occupation domaine public (échafaudage rue)",
				min: 150,
				max: 600,
				unite: "€/mois",
			},
			{
				label: "Nettoyage cryogénique ou sablage (pierres de taille)",
				min: 45,
				max: 110,
				unite: "€/m²",
			},
			{
				label: "Réfection de modénatures / corniches en pierre",
				min: 120,
				max: 450,
				unite: "€/ml",
			},
		],
		verification:
			"Minimum 60€/m² TTC pour peinture simple. Enduit monocouche : 80-120€/m². ITE : 160-300€/m². L'échafaudage représente 20-35% du budget sur petites surfaces (< 60m²).",
		permis:
			"Déclaration préalable souvent requise en zone protégée, ABF ou PLU spécifique.",
	},

	// ─────────────────────────────────────────────
	// ISOLATION
	// TVA 5.5% amélioration énergétique
	// ─────────────────────────────────────────────
	isolation: {
		label: "Isolation thermique",
		tva: 0.055,
		tvaRaison:
			"Travaux d'amélioration de la performance énergétique (logement > 2 ans)",
		prixM2: { min: 20, max: 280, unite: "€/m² selon type d'isolation" },
		budgetTypique: {
			min: 2000,
			max: 30000,
			description:
				"Variable selon surface et type (combles, ITE, ITI, plancher)",
		},
		tauxHoraire: [
			{ min: 42, max: 58, metier: "Isolateur / souffleur" },
			{ min: 50, max: 65, metier: "Plaquiste (ITI/ITE)" },
		],
		postesObligatoires: [
			"Fourniture isolant (certifié ACERMI)",
			"Pose (soufflage, rouleaux, panneaux)",
			"Pare-vapeur ou frein-vapeur (si nécessaire selon configuration)",
			"Finitions (bandes, plafond placo si combles aménagés)",
		],
		postesOptionnels: [
			"Traitement charpente avant isolation",
			"VMC double flux (obligatoire recommandé si isolation renforcée)",
			"Trappe d'accès combles isolée",
		],
		prixUnitaires: [
			{
				label: "Combles perdus soufflage laine cellulose/roche",
				min: 25,
				max: 55,
				unite: "€/m² posé",
			},
			{
				label: "Combles perdus panneaux ouate",
				min: 30,
				max: 65,
				unite: "€/m² posé",
			},
			{
				label: "Combles aménageables rouleaux (entre chevrons)",
				min: 35,
				max: 90,
				unite: "€/m² posé",
			},
			{
				label: "ITE polystyrène graphité 14cm",
				min: 140,
				max: 220,
				unite: "€/m² posé",
			},
			{
				label: "ITE laine de roche 14cm",
				min: 160,
				max: 280,
				unite: "€/m² posé",
			},
			{
				label: "ITI murs (plaque+laine 100mm)",
				min: 40,
				max: 90,
				unite: "€/m² posé",
			},
			{
				label: "Plancher bas (sous-sol/vide sanitaire)",
				min: 25,
				max: 70,
				unite: "€/m² posé",
			},
			{
				label: "Sarking toiture (100mm PUR)",
				min: 80,
				max: 160,
				unite: "€/m² posé",
			},
			{
				label: "Dépose ancienne isolation laine de verre irritante",
				min: 10,
				max: 25,
				unite: "€/m²",
			},
			{
				label: "Traitement fongicide/insecticide charpente (préventif)",
				min: 15,
				max: 35,
				unite: "€/m²",
			},
			{
				label: "Étanchéité à l'air (test infiltrométrie + rubans)",
				min: 600,
				max: 1200,
				unite: "€/forfait",
			},
		],
		verification:
			"Artisan RGE obligatoire pour les aides. Combles perdus soufflage : 25-55€/m². ITE : 140-280€/m². Vérifier épaisseur minimale selon DPE cible.",
	},

	// ─────────────────────────────────────────────
	// MENUISERIES EXTÉRIEURES
	// TVA 5.5% si remplacement par menuiseries performantes
	// ─────────────────────────────────────────────
	menuiserie: {
		label: "Menuiseries extérieures",
		tva: 0.055,
		tvaRaison:
			"Remplacement menuiseries par produits haute performance énergétique (logement > 2 ans)",
		budgetTypique: {
			min: 1500,
			max: 35000,
			description:
				"De 1 fenêtre PVC posée à remplacement complet 10 fenêtres + baie vitrée",
		},
		tauxHoraire: [{ min: 52, max: 68, metier: "Menuisier poseur" }],
		postesObligatoires: [
			"Dépose ancienne menuiserie (huisserie complète ou en applique)",
			"Fourniture menuiserie (PVC, alu, bois, mixte)",
			"Pose et calfeutrement (mousse, mastic, joint)",
			"Raccordement bavette et appui extérieur",
			"Rebouchage et finitions intérieures (tableau, ébrasement)",
		],
		postesOptionnels: [
			"Volets roulants (électriques ou manuels)",
			"Stores intérieurs ou extérieurs",
			"Grilles de ventilation (en rénovation)",
			"Coffre volet roulant rénovation",
		],
		prixUnitaires: [
			{
				label: "Fenêtre PVC DV (dépose totale, 60x120)",
				min: 550,
				max: 900,
				unite: "€ posée TTC",
			},
			{
				label: "Fenêtre alu DV (dépose totale, 60x120)",
				min: 800,
				max: 1500,
				unite: "€ posée TTC",
			},
			{
				label: "Fenêtre bois double vitrage",
				min: 900,
				max: 2000,
				unite: "€ posée TTC",
			},
			{
				label: "Fenêtre triple vitrage PVC",
				min: 700,
				max: 1200,
				unite: "€ posée TTC",
			},
			{
				label: "Baie vitrée alu coulissante 2 vantaux 240x215",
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
				label: "Porte-fenêtre PVC 2 vantaux",
				min: 900,
				max: 2000,
				unite: "€ posée TTC",
			},
			{
				label: "Volet roulant électrique en rénovation",
				min: 500,
				max: 1000,
				unite: "€/unité posée",
			},
			{
				label: "Volet battant alu (paire)",
				min: 400,
				max: 900,
				unite: "€ posée",
			},
			{
				label: "Fenêtre Bois 'Mouton et Gueule de loup' (Haussmannien)",
				min: 1800,
				max: 3500,
				unite: "€ HT posé",
			},
			{
				label: "Option vitrage acoustique renforcé (44.2/16/6)",
				min: 250,
				max: 600,
				unite: "€/fenêtre",
			},
			{
				label: "Dépose totale avec conservation des volets intérieurs bois",
				min: 300,
				max: 700,
				unite: "€/fenêtre",
			},
		],
		verification:
			"En 2025, une fenêtre PVC posée (dépose totale) coûte minimum 550€ TTC en entreprise. Moins de 500€ c'est main d'oeuvre seule ou menuiserie très bas de gamme.",
	},

	// ─────────────────────────────────────────────
	// AMÉNAGEMENT INTÉRIEUR / COMBLES
	// TVA 10% rénovation standard
	// ─────────────────────────────────────────────
	amenagement_interieur: {
		label: "Aménagement intérieur / Combles aménagés",
		tva: 0.1,
		tvaRaison: "Rénovation logement > 2 ans",
		prixM2: {
			min: 600,
			max: 1200,
			unite: "€/m² TTC aménagement combles complet",
		},
		budgetTypique: {
			min: 18000,
			max: 55000,
			description:
				"Combles aménagés 25-50m² avec Velux, isolation, placo, sol, élec",
		},
		tauxHoraire: [
			{ min: 42, max: 58, metier: "Plaquiste" },
			{ min: 55, max: 70, metier: "Charpentier" },
			{ min: 58, max: 72, metier: "Électricien" },
			{ min: 52, max: 68, metier: "Menuisier" },
		],
		postesObligatoires: [
			"Vérification charpente + renforcement si nécessaire (devis charpentier)",
			"Isolation thermique rampants (R ≥ 6 recommandé) + plancher",
			"Pare-vapeur ou frein-vapeur",
			"Cloisons placo BA13 (y compris retours inclinés)",
			"Plafonds placo BA13 sur ossature",
			"Électricité (tableau divisionnaire, prises, éclairage, VMC)",
			"Revêtement sol (parquet flottant, carrelage)",
			"Peinture (2 couches)",
			"Finitions (plinthes, baguettes, encadrements)",
		],
		postesOptionnels: [
			"Velux / fenêtre de toit (900-2500€/unité posée)",
			"Salle de bain dans les combles (+8000-20000€)",
			"Escalier d'accès (+2500-8000€)",
			"VMC double flux",
			"Lucarnes (2000-8000€/unité)",
		],
		prixUnitaires: [
			{
				label: "Velux GGL standard posé",
				min: 900,
				max: 1800,
				unite: "€/unité",
			},
			{
				label: "Velux avec volet roulant électrique",
				min: 1500,
				max: 2800,
				unite: "€/unité",
			},
			{
				label: "Cloison placo BA13 (fournie posée)",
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
				label: "Entoilage de mur fissuré (fourni posé)",
				min: 25,
				max: 45,
				unite: "€/m²",
			},
			{
				label: "Lessivage et peinture soignée sur moulures complexes",
				min: 15,
				max: 35,
				unite: "€/ml",
			},
			{
				label: "Vitrification parquet 3 couches (trafic intense)",
				min: 35,
				max: 60,
				unite: "€/m²",
			},
			{
				label: "Création trémie d'escalier (sciage dalle ou solivage)",
				min: 800,
				max: 2500,
				unite: "€/unité",
			},
			{
				label: "Renforcement de plancher bois (lambourdage/OSB)",
				min: 45,
				max: 110,
				unite: "€/m²",
			},
			{
				label: "Isolation phonique de cloison (laine de roche interne)",
				min: 12,
				max: 25,
				unite: "€/m² surcoût",
			},
		],
		verification:
			"Minimum 600€/m² TTC pour combles complets. Pour 30m², budget minimum 18 000€ TTC. Un projet < 500€/m² manque l'isolation conforme ou l'électricité.",
	},

	// ─────────────────────────────────────────────
	// GROS OEUVRE / DÉMOLITION / FONDATIONS
	// TVA 20% construction neuve, 10% si rénovation > 2 ans
	// ─────────────────────────────────────────────
	gros_oeuvre: {
		label: "Gros œuvre / Démolition / Fondations",
		tva: 0.2,
		tvaRaison:
			"Construction neuve — 10% si démolition/rénovation intérieure logement > 2 ans",
		budgetTypique: {
			min: 8000,
			max: 80000,
			description:
				"Dalle 30m² avec terrassement : 8-15k€. Ouverture mur porteur + IPN : 4-10k€. Fondations + élévation 50m² : 40-80k€",
		},
		tauxHoraire: [
			{ min: 52, max: 72, metier: "Maçon" },
			{ min: 62, max: 82, metier: "Chef de chantier" },
			{ min: 38, max: 50, metier: "Manœuvre" },
			{ min: 80, max: 120, metier: "Bureau d'études structure (IPN)" },
		],
		postesObligatoires: [
			"Étude de sol (G1-G2 recommandé avant fondations)",
			"Terrassement (mini-pelle + engins)",
			"Fondations (semelles filantes, longrines ou radier selon sol)",
			"Élévation murs (parpaings, briques, béton banché)",
			"Dalle béton armé (ferraillage + coulage)",
			"Évacuation des déchets (benne 10-30m³)",
		],
		postesOptionnels: [
			"Étude structure + plan IPN (bureau d'études obligatoire pour mur porteur)",
			"Coffrage perdu / banché",
			"Étanchéité fondations (cuvelage, drain)",
			"Nivellement et compactage",
		],
		prixUnitaires: [
			{
				label: "Terrassement mini-pelle",
				min: 40,
				max: 80,
				unite: "€/m³ évacuée",
			},
			{
				label: "Terrassement engins lourds",
				min: 20,
				max: 50,
				unite: "€/m³ évacuée",
			},
			{ label: "Dalle béton armé 15-20cm", min: 100, max: 200, unite: "€/m²" },
			{
				label: "Mur parpaing 20cm (fourni posé)",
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
				label: "Semelles filantes (coulées en place)",
				min: 150,
				max: 280,
				unite: "€/ml",
			},
			{
				label: "Sondage de structure (recherche poutrelles/murs)",
				min: 450,
				max: 1200,
				unite: "€/forfait",
			},
			{
				label: "Chevillage/Étayage complexe (sécurisation avant démolition)",
				min: 800,
				max: 2500,
				unite: "€/forfait",
			},
			{
				label: "Évacuation gravats étage sans ascenseur (surcoût MO)",
				min: 45,
				max: 90,
				unite: "€/m³",
			},
			{
				label: "Percement dalle béton (passage gaines/évacuations)",
				min: 150,
				max: 450,
				unite: "€/unité",
			},
		],
		verification:
			"Ouverture mur porteur + IPN : minimum 3500€ TTC (étude structure obligatoire). Dalle 30m² : minimum 5000€ TTC terrassement inclus. Ne jamais oublier l'évacuation des gravats.",
		permis:
			"Permis de construire si création de surface > 20m². Déclaration préalable au minimum. IPN : étude structure obligatoire.",
	},

	// ─────────────────────────────────────────────
	// PLOMBERIE / CHAUFFAGE
	// TVA 10% rénovation standard
	// ─────────────────────────────────────────────
	plomberie: {
		label: "Plomberie / Chauffage",
		tva: 0.1,
		tvaRaison:
			"Rénovation logement > 2 ans (5.5% si équipements de chauffage performants éligibles MaPrimeRénov)",
		budgetTypique: {
			min: 1500,
			max: 30000,
			description:
				"Remplacement chauffe-eau : 1500-3000€. Réfection réseau logement : 5-15k€. PAC air/eau : 14-25k€",
		},
		tauxHoraire: [
			{ min: 62, max: 82, metier: "Plombier" },
			{ min: 65, max: 88, metier: "Chauffagiste" },
		],
		postesObligatoires: [
			"Dépose installation existante si remplacement",
			"Fourniture équipements (certifiés NF/CE)",
			"Pose et raccordement (cuivre, PER, multicouche)",
			"Tests pression + étanchéité (obligatoires)",
			"Mise en service + réglages",
		],
		postesOptionnels: [
			"Traitement eau (adoucisseur, filtre)",
			"Calorifugeage des canalisations",
			"Télémaintenance (PAC, chaudière)",
		],
		prixUnitaires: [
			{
				label: "PAC air/eau (11-14kW) fournie posée",
				min: 14000,
				max: 25000,
				unite: "€ TTC",
			},
			{
				label: "PAC air/air split (multi-split 3 zones)",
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
				label: "Plancher chauffant hydraulique (réno)",
				min: 60,
				max: 120,
				unite: "€/m²",
			},
			{
				label: "Remplacement robinetterie (lavabo/évier)",
				min: 150,
				max: 450,
				unite: "€/point",
			},
			{
				label: "Création réseau PER (par pièce)",
				min: 800,
				max: 2000,
				unite: "€ fourni posé",
			},
			{
				label: "Raccordement sur colonne montante existante (fonte/acier)",
				min: 350,
				max: 850,
				unite: "€/point",
			},
			{
				label: "Modification réseau chauffage central (déplacement radiateur)",
				min: 400,
				max: 1200,
				unite: "€/unité",
			},
			{
				label: "Habillage/Coffrage technique tuyauterie",
				min: 60,
				max: 150,
				unite: "€/ml",
			},
			{
				label: "Dépose baignoire fonte (poids lourd + évacuation)",
				min: 250,
				max: 550,
				unite: "€/unité",
			},
		],
		verification:
			"PAC air/eau complète (pose + mise en service) : jamais sous 12 000€ HT. Chauffe-eau thermodynamique : minimum 2500€ TTC posé. Éviter les devis sans test pression.",
	},

	// ─────────────────────────────────────────────
	// ÉLECTRICITÉ
	// TVA 10% rénovation standard
	// ─────────────────────────────────────────────
	electricite: {
		label: "Électricité",
		tva: 0.1,
		tvaRaison: "Rénovation logement > 2 ans",
		budgetTypique: {
			min: 1500,
			max: 30000,
			description:
				"Tableau seul : 1500-4000€. Mise aux normes maison 80m² : 8000-18000€. Installation neuve : 100-200€/m²",
		},
		tauxHoraire: [
			{ min: 58, max: 78, metier: "Électricien" },
			{ min: 65, max: 85, metier: "Électricien chef d'équipe" },
		],
		postesObligatoires: [
			"Fourniture matériel (câbles, appareillage, tableau)",
			"Pose et câblage (respect NF C 15-100)",
			"Tableau électrique (disjoncteurs différentiels, parafoudre si nécessaire)",
			"Test et vérification (mesures terre, isolement)",
			"Certificat Consuel (obligatoire mise aux normes)",
		],
		postesOptionnels: [
			"Mise en place VMC (simple ou double flux)",
			"Domotique (variateurs, volets, alarme)",
			"Borne de recharge VE (IRVE)",
			"Éclairage extérieur",
			"Panneau photovoltaïque (autoconsommation)",
		],
		prixUnitaires: [
			{
				label: "Tableau électrique 13 modules posé",
				min: 1200,
				max: 2500,
				unite: "€ TTC",
			},
			{
				label: "Tableau électrique 26 modules posé",
				min: 1800,
				max: 3500,
				unite: "€ TTC",
			},
			{
				label: "Point électrique prise/inter (appareillage inclus)",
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
			{ label: "Borne IRVE (7kW) posée", min: 1000, max: 2500, unite: "€ TTC" },
			{
				label: "VMC simple flux hygro posée",
				min: 600,
				max: 1500,
				unite: "€ TTC",
			},
			{ label: "VMC double flux posée", min: 3000, max: 7000, unite: "€ TTC" },
			{
				label: "Saignée dans mur brique/plâtre + rebouchage",
				min: 40,
				max: 80,
				unite: "€/ml",
			},
			{
				label: "Point lumineux encastré dans plafond ancien (staff/plâtre)",
				min: 120,
				max: 220,
				unite: "€/unité",
			},
			{
				label: "Appareillage luxe (Laiton, Fonte, Porcelaine)",
				min: 45,
				max: 180,
				unite: "€/surcoût par point",
			},
			{
				label: "Installation de spots LED sur variateur (circuit dédié)",
				min: 180,
				max: 350,
				unite: "€/point posé",
			},
			{
				label: "Câblage réseau RJ45 Cat 6/7 (coffret communication)",
				min: 150,
				max: 300,
				unite: "€/prise posée",
			},
			{
				label: "Restauration lustre ancien (fixation renforcée + câblage)",
				min: 120,
				max: 400,
				unite: "€/unité",
			},
		],
		verification:
			"Mise aux normes NF C 15-100 : compter 100-180€/m² TTC pour une maison. Tableau seul minimum 1200€ TTC posé. Le Consuel est obligatoire et coûte 130-200€.En rénovation totale avec encastrement dans les murs (saignées), le budget descend rarement sous 150€/m² HT. Pour 60m², un budget de 10 000€ à 14 000€ est la norme.",
	},

	// ─────────────────────────────────────────────
	// RÉNOVATION INTÉRIEURE COMPLÈTE
	// TVA 10% rénovation standard
	// ─────────────────────────────────────────────
	renovation_interieure: {
		label: "Rénovation intérieure complète",
		tva: 0.1,
		tvaRaison: "Rénovation standard logement > 2 ans",
		prixM2: {
			min: 700,
			max: 1800,
			unite: "€/m² TTC rénovation complète second œuvre",
		},
		budgetTypique: {
			min: 20000,
			max: 200000,
			description:
				"Rafraîchissement (peinture+sol) : 200-400€/m². Rénovation partielle : 400-700€/m². Rénovation complète : 700-1800€/m²",
		},
		tauxHoraire: [
			{ min: 42, max: 58, metier: "Plaquiste / peintre" },
			{ min: 52, max: 70, metier: "Carreleur" },
			{ min: 62, max: 80, metier: "Plombier" },
			{ min: 58, max: 75, metier: "Électricien" },
		],
		postesObligatoires: [
			"Dépose et démolition (cloisons, revêtements, faux plafonds)",
			"Évacuation des déchets (benne)",
			"Préparation supports (ragréage, enduits, bouchage)",
			"Revêtements sol (carrelage, parquet, stratifié)",
			"Revêtements murs (peinture, carrelage, faïence)",
			"Plafonds (peinture ou faux plafond)",
			"Finitions (plinthes, baguettes, joints)",
			"Nettoyage chantier",
		],
		postesOptionnels: [
			"Redistribution cloisons / création cloisons",
			"Mise aux normes électricité (NF C 15-100)",
			"Rénovation plomberie (réseau + appareils)",
			"Isolation thermique et acoustique",
			"Menuiseries intérieures (portes, placards)",
		],
		prixUnitaires: [
			{ label: "Dépose carrelage sol", min: 20, max: 45, unite: "€/m²" },
			{ label: "Ragréage autonivelant", min: 25, max: 55, unite: "€/m²" },
			{ label: "Parquet stratifié posé", min: 35, max: 80, unite: "€/m²" },
			{ label: "Carrelage sol 60x60 posé", min: 60, max: 130, unite: "€/m²" },
			{
				label: "Peinture murs 2 couches (fournie posée)",
				min: 20,
				max: 45,
				unite: "€/m²",
			},
			{
				label: "Cloison placo simple (fournie posée)",
				min: 45,
				max: 75,
				unite: "€/m²",
			},
			{ label: "Faux plafond placo", min: 45, max: 80, unite: "€/m²" },
			{
				label: "Porte intérieure posée (fournie)",
				min: 450,
				max: 1200,
				unite: "€/unité",
			},
			{
				label: "Ouverture mur porteur (IPN + pose + calcul bureau d'études)",
				min: 3500,
				max: 8000,
				unite: "€/unité",
			},
			{
				label: "Dépose de cloison brique/plâtre (fourni évacuation)",
				min: 35,
				max: 70,
				unite: "€/m²",
			},
			{
				label: "Forfait évacuation déchets (benne 8m³ incluse)",
				min: 600,
				max: 1200,
				unite: "€/unité",
			},
			{
				label: "Isolation phonique sous parquet (chape sèche ou isolant)",
				min: 25,
				max: 55,
				unite: "€/m²",
			},
			{
				label: "Création de faux plafond acoustique (sur suspentes)",
				min: 55,
				max: 95,
				unite: "€/m²",
			},
		],
		verification:
			"Rafraîchissement (peinture seule) : 150-300€/m². Rénovation partielle (sol+peinture) : 300-500€/m². Rénovation complète second œuvre : minimum 700€/m² TTC.",
	},

	// ─────────────────────────────────────────────
	// AMÉNAGEMENT EXTÉRIEUR / TERRASSE / ALLÉE
	// TVA 20% travaux neufs extérieurs
	// ─────────────────────────────────────────────
	amenagement_exterieur: {
		label: "Aménagement extérieur / Terrasse / Allée",
		tva: 0.2,
		tvaRaison: "Travaux extérieurs / aménagement neuf",
		budgetTypique: {
			min: 2000,
			max: 25000,
			description:
				"Terrasse bois 20m² : 3-6k€. Terrasse carrelage 30m² : 4-10k€. Allée stabilisée 80m² : 3-8k€",
		},
		tauxHoraire: [
			{ min: 42, max: 60, metier: "Maçon paysagiste" },
			{ min: 52, max: 68, metier: "Carreleur extérieur" },
			{ min: 45, max: 62, metier: "Menuisier bois" },
		],
		postesObligatoires: [
			"Décaissement et préparation du sol",
			"Pose lit de sable ou béton selon matériau",
			"Fourniture et pose revêtement",
			"Finitions (joints, chants, rebords)",
		],
		postesOptionnels: [
			"Drainage (regard + gaine drainante)",
			"Éclairage extérieur encastré",
			"Clôture / portail",
			"Mobilier béton intégré",
		],
		prixUnitaires: [
			{
				label: "Terrasse bois composite posée",
				min: 80,
				max: 180,
				unite: "€/m²",
			},
			{
				label: "Terrasse bois naturel (pin, exotique)",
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
				label: "Décaissement terre (évacuation incluse)",
				min: 45,
				max: 95,
				unite: "€/m³",
			},
			{
				label: "Dalle béton armé 12cm (préparation incluse)",
				min: 85,
				max: 160,
				unite: "€/m²",
			},
			{
				label: "Muret de soutènement parpaings (enduit 2 faces)",
				min: 180,
				max: 350,
				unite: "€/ml",
			},
			{
				label: "Spot LED extérieur encastré (fourni posé)",
				min: 150,
				max: 300,
				unite: "€/unité",
			},
			{
				label: "Plot réglable pour terrasse (fourniture seule)",
				min: 8,
				max: 20,
				unite: "€/unité",
			},
		],
		verification:
			"Terrasse bois ou carrelage : minimum 80€/m² TTC. Ne pas oublier le décaissement (20-40€/m³) et l'évacuation des terres.",
		permis:
			"Déclaration préalable si surface > 20m² en zone PLU réglementée. Renseignement mairie conseillé.",
	},

	// ─────────────────────────────────────────────
	// PEINTURE INTÉRIEURE
	// TVA 10% rénovation standard
	// ─────────────────────────────────────────────
	peinture: {
		label: "Peinture intérieure / Décoration",
		tva: 0.1,
		tvaRaison: "Rénovation logement > 2 ans",
		prixM2: {
			min: 18,
			max: 60,
			unite: "€/m² TTC murs peints (2 couches + sous-couche)",
		},
		budgetTypique: {
			min: 1500,
			max: 15000,
			description:
				"Appartement 60m² peinture complète : 3000-6000€. Maison 100m² : 5000-12000€",
		},
		tauxHoraire: [
			{ min: 40, max: 55, metier: "Peintre décorateur" },
			{ min: 50, max: 65, metier: "Chef d'équipe peintre" },
		],
		postesObligatoires: [
			"Protection sols et meubles (bâches, adhésifs)",
			"Rebouchage et ponçage (enduit de finition)",
			"Sous-couche ou primaire",
			"Application peinture (2 couches minimum)",
			"Nettoyage chantier",
		],
		postesOptionnels: [
			"Pose papier peint / revêtement mural",
			"Enduit à la chaux ou décoratif",
			"Peinture plafond",
			"Peinture boiseries (portes, fenêtres, plinthes)",
			"Ragréage murs avant peinture",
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
				label: "Peinture boiseries (porte + encadrement)",
				min: 120,
				max: 300,
				unite: "€/unité",
			},
			{ label: "Papier peint posé", min: 30, max: 80, unite: "€/m²" },
			{ label: "Enduit de lissage murs", min: 15, max: 35, unite: "€/m²" },
			{ label: "Ragréage murs plâtre", min: 10, max: 25, unite: "€/m²" },
			{
				label: "Entoilage (pose voile de verre anti-fissure)",
				min: 25,
				max: 45,
				unite: "€/m²",
			},
			{
				label: "Lessivage et peinture sur moulures (précision)",
				min: 18,
				max: 40,
				unite: "€/ml",
			},
			{
				label: "Peinture radiateur fonte (dépose, sablage, peinture)",
				min: 150,
				max: 350,
				unite: "€/unité",
			},
			{
				label: "Ponçage et vitrification parquet (3 couches)",
				min: 35,
				max: 65,
				unite: "€/m²",
			},
			{
				label: "Enduit de ratissage complet (murs à neuf)",
				min: 25,
				max: 50,
				unite: "€/m²",
			},
		],
		verification:
			"Peinture seule (murs + plafond 2 couches) : 18-40€/m². Maison complète (100m² de murs) : minimum 3000€ TTC. En dessous c'est une seule couche ou peinture discount.",
	},
	// ─────────────────────────────────────────────
	// CHEMINÉE / INSERT / POÊLE
	// TVA 10% rénovation standard
	// ─────────────────────────────────────────────
	cheminee: {
		label: "Cheminée / Insert / Poêle",
		tva: 0.1,
		tvaRaison: "Rénovation logement > 2 ans",
		budgetTypique: {
			min: 1500,
			max: 12000,
			description:
				"Vitre insert : 200-400€. Pose insert complet : 3-6k€. Poêle à granulés : 5-12k€",
		},
		tauxHoraire: [
			{ min: 55, max: 72, metier: "Fumiste / Installateur" },
			{ min: 45, max: 60, metier: "Maçon (habillage)" },
		],
		postesObligatoires: [
			"Vérification et ramonage conduit (obligatoire avant pose)",
			"Fourniture et pose équipement (insert, poêle, vitre...)",
			"Raccordement conduit de fumée (tubage si nécessaire)",
			"Test étanchéité et mise en service",
		],
		postesOptionnels: [
			"Tubage inox flexible (150-250€/ml posé)",
			"Habillage maçonné ou bois",
			"Thermostat / régulation",
			"Trappe de visite",
		],
		prixUnitaires: [
			{
				label: "Vitre céramique insert (fournie posée)",
				min: 150,
				max: 400,
				unite: "€/unité",
			},
			{
				label: "Joint d'étanchéité porte insert",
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
		],
		verification:
			"Remplacement vitre seule : 150-400€ TTC posée. Insert complet : minimum 2500€ TTC. Toujours vérifier le conduit avant installation.",
	},

	// ─────────────────────────────────────────────
	// RÉPARATION / REMPLACEMENT PONCTUEL
	// TVA 10% rénovation standard
	// ─────────────────────────────────────────────
	reparation: {
		label: "Réparation / Remplacement ponctuel",
		tva: 0.1,
		tvaRaison: "Rénovation logement > 2 ans",
		budgetTypique: {
			min: 80,
			max: 1500,
			description:
				"Petite réparation ou remplacement d'élément simple (robinet, serrure, vitre...)",
		},
		tauxHoraire: [{ min: 45, max: 65, metier: "Artisan multi-métiers" }],
		postesObligatoires: [
			"Diagnostic et dépose de l'élément défectueux",
			"Fourniture et pose du nouvel élément",
			"Test et vérification",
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
			"Budget max 1500€ TTC. Si le devis dépasse 1500€ pour une réparation simple, vérifier que le poste n'a pas été sur-dimensionné.",
	},
};

// ============================================================
// FONCTIONS D'INJECTION DANS LE PROMPT
// ============================================================

export const getSingleWorkTypeInstruction = (
	workType?: string,
	coefficientTarif: number = 1.0,
	surface?: number,
): string => {
	if (!workType) return "";

	const pricing = workTypePricing[workType];
	if (!pricing) return "";

	const coef = coefficientTarif;
	const ajustement =
		coef !== 1.0 ? `(tarifs ajustés ×${coef.toFixed(2)} pour la région)` : "";

	const lines: string[] = [
		``,
		`🎯 TYPE DE TRAVAUX DÉTECTÉ : "${workType}" - ${pricing.label}`,
		`→ Adapte OBLIGATOIREMENT ta décomposition des postes et tes tarifs à ce type.`,
		``,
		`⚠️ SPÉCIFICITÉS ${pricing.label.toUpperCase()} :`,
		`- TVA applicable : ${(pricing.tva * 100).toFixed(1)}% (${pricing.tvaRaison})`,
	];

	if (pricing.prixM2) {
		lines.push(
			`- Tarif au m² : ${Math.round(pricing.prixM2.min * coef)}-${Math.round(pricing.prixM2.max * coef)} ${pricing.prixM2.unite} ${ajustement}`,
		);
	}

	lines.push(
		`- Budget typique : ${Math.round(pricing.budgetTypique.min * coef)}€ à ${Math.round(pricing.budgetTypique.max * coef)}€ TTC ${ajustement}`,
		`  (${pricing.budgetTypique.description})`,
	);

	lines.push(``, `Tarifs main d'œuvre ${ajustement} :`);
	for (const tarif of pricing.tauxHoraire) {
		lines.push(
			`- ${tarif.metier} : ${Math.round(tarif.min * coef)}-${Math.round(tarif.max * coef)} €/h`,
		);
	}

	lines.push(``, `Postes OBLIGATOIRES à inclure :`);
	for (const poste of pricing.postesObligatoires) {
		lines.push(`✓ ${poste}`);
	}

	if (pricing.postesOptionnels?.length) {
		lines.push(``, `Postes optionnels à évaluer selon la demande :`);
		for (const poste of pricing.postesOptionnels) {
			lines.push(`○ ${poste}`);
		}
	}

	if (pricing.prixUnitaires?.length) {
		lines.push(``, `Prix unitaires de référence ${ajustement} :`);
		for (const pu of pricing.prixUnitaires) {
			lines.push(
				`- ${pu.label} : ${Math.round(pu.min * coef)}-${Math.round(pu.max * coef)} ${pu.unite}`,
			);
		}
	}

	if (pricing.permis) {
		lines.push(``, `⚠️ RÉGLEMENTATION : ${pricing.permis}`);
	}

	lines.push(``, `🚨 VÉRIFICATION OBLIGATOIRE AVANT ENVOI :`);
	lines.push(`→ ${pricing.verification}`);

	if (surface && pricing.prixM2) {
		const minTotal = Math.round(surface * pricing.prixM2.min * coef);
		const maxTotal = Math.round(surface * pricing.prixM2.max * coef);
		lines.push(
			`→ Pour ${surface}m² détectés : total TTC attendu entre ${minTotal}€ et ${maxTotal}€`,
			`→ Si ton total est hors de cette fourchette, RECOMMENCE et vérifie les postes`,
		);
	}

	lines.push(``);
	return lines.join(`\n`);
};

export const getRepairTypeInstructions = (
	workType: string,
	coefficientTarif: number = 1.0,
): string => {
	const pricing = workTypePricing[workType];
	if (!pricing) return "";

	const coef = coefficientTarif;
	const lines = [
		`🔧 TYPE DE RÉPARATION : ${pricing.label}`,
		`- TVA : ${(pricing.tva * 100).toFixed(1)}%`,
		``,
		`Tarifs main d'œuvre :`,
	];

	for (const tarif of pricing.tauxHoraire) {
		lines.push(
			`- ${tarif.metier} : ${Math.round(tarif.min * coef)}-${Math.round(tarif.max * coef)} €/h`,
		);
	}

	if (pricing.prixUnitaires?.length) {
		lines.push(``, `Prix unitaires de référence :`);
		for (const pu of pricing.prixUnitaires) {
			lines.push(
				`- ${pu.label} : ${Math.round(pu.min * coef)}-${Math.round(pu.max * coef)} ${pu.unite}`,
			);
		}
	}

	return lines.join(`\n`);
};

export const getWorkTypeInstructions = (
	workTypes: string[],
	coefficientTarif: number = 1.0,
	surface?: number,
): string => {
	if (!workTypes.length) return "";

	const instructions = workTypes
		.map((wt) => getSingleWorkTypeInstruction(wt, coefficientTarif, surface))
		.join("\n");

	let globalCheck = "";
	if (workTypes.length > 1) {
		const budgetMinGlobal = workTypes.reduce((sum, wt) => {
			return (
				sum + (workTypePricing[wt]?.budgetTypique.min ?? 0) * coefficientTarif
			);
		}, 0);

		globalCheck = `
🚨 VÉRIFICATION GLOBALE PROJET MULTI-TRAVAUX (${workTypes.length} corps d'état) :
→ Budget minimum global estimé (somme des budgets typiques) : ${Math.round(budgetMinGlobal)}€ TTC
→ Si ton total TTC est inférieur à ce montant, des postes sont sous-évalués ou manquants
→ RECOMMENCE si ton total est anormalement bas
`;
	}

	return instructions + globalCheck;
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
];
