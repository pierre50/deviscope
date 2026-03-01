import type { ProjectClassification } from "../openai/analyzeProjectContext";

interface SimulationGenerationResult {
	result: any;
	fullPromptCapture: { system: string; user: string };
}

const MOCK_RESULTS: any[] = [
	// Cas 1 : SDB standard
	{
		entete: {
			titre: "Rénovation Salle de Bain",
			titreMetier: "Estimateur Senior en Construction",
			syntheseProjet: "Rénovation complète d'une salle de bain de 8m².",
			localisationStylisee: "Île-de-France",
		},
		expertiseVisuelle:
			"Salle de bain ancienne nécessitant dépose complète et réfection totale.",
		metreEstime: {
			items: [
				{
					label: "Surface totale",
					valeur: "8",
					precision: "m²",
					description: "Surface salle de bain",
				},
				{
					label: "Faïence murale",
					valeur: "20",
					precision: "m²",
					description: "Surface murale à carreler",
				},
			],
		},
		chiffrage: {
			detailsGeneraux: [
				{
					item: "Dépose complète + évacuation",
					quantite: "1 forfait",
					tempsEstime: 16,
					tauxHoraire: 55,
					fournitures: 200,
					remarque: "Dépose carrelage, sanitaires, évacuation benne.",
					gamme: "moyen",
				},
				{
					item: "Étanchéité SPEC zone douche",
					quantite: "6 m²",
					tempsEstime: 8,
					tauxHoraire: 60,
					fournitures: 180,
					remarque: "Kit étanchéité sous carrelage.",
					gamme: "moyen",
				},
				{
					item: "Carrelage sol grès cérame R10",
					quantite: "8 m²",
					tempsEstime: 12,
					tauxHoraire: 60,
					fournitures: 600,
					remarque: "Grès cérame antidérapant R10 minimum.",
					gamme: "moyen",
				},
				{
					item: "Faïence murale moderne",
					quantite: "20 m²",
					tempsEstime: 24,
					tauxHoraire: 60,
					fournitures: 1200,
					remarque: "Faïence format 30x60.",
					gamme: "moyen",
				},
				{
					item: "Plomberie arrivées + évacuations",
					quantite: "1 forfait",
					tempsEstime: 12,
					tauxHoraire: 70,
					fournitures: 800,
					remarque: "Remplacement réseau PER + évacuations PVC.",
					gamme: "moyen",
				},
				{
					item: "Baignoire + robinetterie",
					quantite: "1 unité",
					tempsEstime: 8,
					tauxHoraire: 70,
					fournitures: 900,
					remarque: "Baignoire acrylique + mitigeur bain.",
					gamme: "moyen",
				},
				{
					item: "Lavabo + meuble vasque",
					quantite: "1 unité",
					tempsEstime: 6,
					tauxHoraire: 70,
					fournitures: 600,
					remarque: "Meuble 60cm + vasque à poser.",
					gamme: "moyen",
				},
				{
					item: "VMC hygroréglable",
					quantite: "1 unité",
					tempsEstime: 4,
					tauxHoraire: 65,
					fournitures: 250,
					remarque: "VMC type B hygroréglable NF C 15-100.",
					gamme: "moyen",
				},
				{
					item: "Finitions joints silicone + miroir",
					quantite: "1 forfait",
					tempsEstime: 4,
					tauxHoraire: 55,
					fournitures: 150,
					remarque: "Joints sanitaires + miroir 60x80.",
					gamme: "moyen",
				},
			],
		},
		scenariosDecouverte: [
			{
				risque: "Tuyauterie vétuste à remplacer",
				impact: "+500€ à +1200€",
				probabilite: "moyenne",
				action: "Prévoir inspection plomberie avant travaux.",
			},
			{
				risque: "Murs non droits, reprise enduit",
				impact: "+300€ à +600€",
				probabilite: "faible",
				action: "Vérifier planéité avant pose faïence.",
			},
			{
				risque: "Étanchéité insuffisante existante",
				impact: "+400€ à +800€",
				probabilite: "moyenne",
				action: "Appliquer kit étanchéité renforcé.",
			},
		],
		conseilsTechniques: [
			"Utiliser des matériaux classés A+ pour l'humidité.",
			"Prévoir une ventilation efficace pour éviter condensation.",
			"Vérifier la pente d'écoulement avant pose carrelage sol.",
		],
		fiabiliteEstimation: {
			niveauRisque: "STABLE",
			facteursLimitants: [
				"État installations existantes non évalué",
				"Accès chantier non vérifié",
			],
		},
	},

	// Cas 2 : Réparation robinet
	{
		entete: {
			titre: "Réparation Robinet Cuisine",
			titreMetier: "Plombier Dépanneur",
			syntheseProjet: "Remplacement robinet mitigeur cuisine.",
			localisationStylisee: "Paris",
		},
		expertiseVisuelle:
			"Fuite robinet mitigeur, joint défaillant ou cartouche à remplacer.",
		metreEstime: { items: [] },
		chiffrage: {
			detailsGeneraux: [
				{
					item: "Forfait Déplacement et Prise en charge",
					quantite: "1 forfait",
					tempsEstime: 0,
					tauxHoraire: 0,
					fournitures: 65,
					remarque: "Déplacement et diagnostic inclus.",
					gamme: "moyen",
				},
				{
					item: "Remplacement mitigeur cuisine",
					quantite: "1 unité",
					tempsEstime: 2,
					tauxHoraire: 75,
					fournitures: 180,
					remarque: "Mitigeur cuisine NF standard.",
					gamme: "moyen",
				},
			],
		},
		scenariosDecouverte: [
			{
				risque: "Robinets d'arrêt grippés",
				impact: "+80€ à +150€",
				probabilite: "faible",
				action: "Prévoir remplacement robinets d'arrêt.",
			},
		],
		conseilsTechniques: [
			"Couper l'eau au compteur avant intervention.",
			"Vérifier pression réseau après remplacement.",
		],
		fiabiliteEstimation: {
			niveauRisque: "STABLE",
			facteursLimitants: ["Accessibilité sous l'évier non vérifiée"],
		},
	},

	// Cas 3 : Peinture appartement
	{
		entete: {
			titre: "Peinture Appartement Complet",
			titreMetier: "Estimateur Senior en Construction",
			syntheseProjet:
				"Rafraîchissement peinture appartement 60m², parquet et carrelage entrée.",
			localisationStylisee: "Lyon, Auvergne-Rhône-Alpes",
		},
		expertiseVisuelle:
			"Appartement standard à rafraîchir, supports en bon état général.",
		metreEstime: {
			items: [
				{
					label: "Surface totale",
					valeur: "60",
					precision: "m²",
					description: "Surface habitable",
				},
				{
					label: "Surface peinte",
					valeur: "150",
					precision: "m²",
					description: "Murs + plafonds",
				},
				{
					label: "Parquet chambres",
					valeur: "30",
					precision: "m²",
					description: "Surface parquet",
				},
				{
					label: "Carrelage entrée",
					valeur: "10",
					precision: "m²",
					description: "Surface carrelage",
				},
			],
		},
		chiffrage: {
			detailsGeneraux: [
				{
					item: "Protection sols et meubles",
					quantite: "60 m²",
					tempsEstime: 8,
					tauxHoraire: 45,
					fournitures: 150,
					remarque: "Film de protection + adhésif de masquage.",
					gamme: "moyen",
				},
				{
					item: "Rebouchage + ponçage murs",
					quantite: "150 m²",
					tempsEstime: 12,
					tauxHoraire: 45,
					fournitures: 200,
					remarque: "Enduit de rebouchage + ponçage léger.",
					gamme: "moyen",
				},
				{
					item: "Peinture murs 2 couches",
					quantite: "120 m²",
					tempsEstime: 24,
					tauxHoraire: 48,
					fournitures: 800,
					remarque: "Peinture acrylique mate lessivable.",
					gamme: "moyen",
				},
				{
					item: "Peinture plafonds 2 couches",
					quantite: "60 m²",
					tempsEstime: 16,
					tauxHoraire: 48,
					fournitures: 400,
					remarque: "Peinture plafond blanche mate.",
					gamme: "moyen",
				},
				{
					item: "Pose parquet stratifié chambres",
					quantite: "30 m²",
					tempsEstime: 16,
					tauxHoraire: 52,
					fournitures: 1200,
					remarque: "Parquet stratifié AC4 + sous-couche phonique.",
					gamme: "moyen",
				},
				{
					item: "Pose carrelage entrée",
					quantite: "10 m²",
					tempsEstime: 10,
					tauxHoraire: 55,
					fournitures: 550,
					remarque: "Carrelage grès cérame 60x60.",
					gamme: "moyen",
				},
				{
					item: "Plinthes + finitions",
					quantite: "1 forfait",
					tempsEstime: 6,
					tauxHoraire: 45,
					fournitures: 300,
					remarque: "Plinthes MDF peintes + joints.",
					gamme: "moyen",
				},
			],
		},
		scenariosDecouverte: [
			{
				risque: "Fissures importantes à traiter",
				impact: "+200€ à +500€",
				probabilite: "faible",
				action: "Prévoir bande armée sur fissures.",
			},
			{
				risque: "Parquet existant à déposer",
				impact: "+300€ à +600€",
				probabilite: "moyenne",
				action: "Vérifier état sol avant pose.",
			},
		],
		conseilsTechniques: [
			"Aérer entre chaque couche de peinture.",
			"Poser le parquet en dernier pour éviter les dégradations.",
			"Choisir plinthes assorties au parquet pour finition cohérente.",
		],
		fiabiliteEstimation: {
			niveauRisque: "STABLE",
			facteursLimitants: ["État supports non vérifié sur place"],
		},
	},

	// Cas 4 : LUXE Haussmannien
	{
		entete: {
			titre: "Rénovation Haussmannien Luxe",
			titreMetier: "Estimateur Senior Haut de Gamme",
			syntheseProjet:
				"Réfection parquet point de Hongrie, restauration moulures, peinture chaux.",
			localisationStylisee: "Paris 16ème",
		},
		expertiseVisuelle:
			"Appartement Haussmannien hauts plafonds, parquet et moulures à restaurer, prestations haut de gamme.",
		metreEstime: {
			items: [
				{
					label: "Surface totale",
					valeur: "120",
					precision: "m²",
					description: "Surface habitable",
				},
				{
					label: "Parquet point de Hongrie",
					valeur: "90",
					precision: "m²",
					description: "Ponçage + vitrification",
				},
				{
					label: "Hauteur sous plafond",
					valeur: "3.2",
					precision: "m",
					description: "Plafond Haussmannien",
				},
			],
		},
		chiffrage: {
			detailsGeneraux: [
				{
					item: "Protection chantier renforcée",
					quantite: "120 m²",
					tempsEstime: 16,
					tauxHoraire: 65,
					fournitures: 800,
					remarque: "Protection moulures, parquet, boiseries.",
					gamme: "moyen",
				},
				{
					item: "Ponçage parquet point de Hongrie",
					quantite: "90 m²",
					tempsEstime: 48,
					tauxHoraire: 75,
					fournitures: 500,
					remarque: "Ponçage bande + détail, 3 passages.",
					gamme: "haut",
				},
				{
					item: "Vitrification parquet 3 couches",
					quantite: "90 m²",
					tempsEstime: 24,
					tauxHoraire: 75,
					fournitures: 1800,
					remarque: "Vitrification mat satiné haute résistance.",
					gamme: "haut",
				},
				{
					item: "Restauration moulures staff",
					quantite: "80 ml",
					tempsEstime: 60,
					tauxHoraire: 80,
					fournitures: 2000,
					remarque: "Reprise staff, mastic spécialisé.",
					gamme: "haut",
				},
				{
					item: "Enduit de lissage murs",
					quantite: "300 m²",
					tempsEstime: 80,
					tauxHoraire: 65,
					fournitures: 3000,
					remarque: "Enduit lissage fin sur grande surface.",
					gamme: "haut",
				},
				{
					item: "Peinture chaux naturelle 2 couches",
					quantite: "300 m²",
					tempsEstime: 60,
					tauxHoraire: 65,
					fournitures: 4500,
					remarque: "Badigeon chaux naturelle mat.",
					gamme: "haut",
				},
				{
					item: "Peinture plafonds rosaces",
					quantite: "120 m²",
					tempsEstime: 40,
					tauxHoraire: 70,
					fournitures: 1200,
					remarque: "Peinture blanche + mise en valeur rosaces.",
					gamme: "haut",
				},
				{
					item: "Boiseries + encadrements portes",
					quantite: "12 unités",
					tempsEstime: 36,
					tauxHoraire: 70,
					fournitures: 2400,
					remarque: "Peinture laquée brillante boiseries.",
					gamme: "haut",
				},
			],
		},
		scenariosDecouverte: [
			{
				risque: "Parquet trop mince à remplacer",
				impact: "+8000€ à +15000€",
				probabilite: "faible",
				action: "Vérifier épaisseur avant intervention.",
			},
			{
				risque: "Moulures trop dégradées, refonte",
				impact: "+2000€ à +5000€",
				probabilite: "moyenne",
				action: "Expertise stucateur avant devis final.",
			},
			{
				risque: "Plomberie ancienne dans murs",
				impact: "+1500€ à +3000€",
				probabilite: "faible",
				action: "Endoscopie avant saignées.",
			},
		],
		conseilsTechniques: [
			"Faire appel à un stucateur spécialisé pour les moulures.",
			"Utiliser peinture minérale à la chaux pour respirabilité des murs anciens.",
			"Préserver l'authenticité des matériaux d'origine.",
		],
		fiabiliteEstimation: {
			niveauRisque: "INCERTAIN",
			facteursLimitants: [
				"État moulures non évalué",
				"Épaisseur parquet inconnue",
				"Présence plomb possible",
			],
		},
	},
];

export async function mockRunSimulationGeneration(
	classification: ProjectClassification,
): Promise<SimulationGenerationResult> {
	// Simule le délai GPT (~8-15s)
	await new Promise((resolve) =>
		setTimeout(resolve, 8000 + Math.random() * 5000),
	);

	// Essaie de matcher un cas cohérent avec l'intent
	const pool =
		classification.intent === "REPARATION"
			? MOCK_RESULTS.filter((_, i) => i === 1) // cas réparation
			: MOCK_RESULTS.filter((_, i) => i !== 1); // tous sauf réparation

	const randomIndex = Math.floor(Math.random() * pool.length);
	const result = pool[randomIndex]!;

	return {
		result,
		fullPromptCapture: {
			system: "[MOCK] System prompt non généré en mode dev.",
			user: "[MOCK] User prompt non généré en mode dev.",
		},
	};
}
