import type { ProjectClassification } from "../openai/analyzeProjectContext";

interface SimulationDetail {
	item: string;
	quantite: string;
	tempsEstime: number;
	tauxHoraire: number;
	fournitures: number;
	remarque: string;
	gamme: "bas" | "moyen" | "haut";
}

interface SimulationResult {
	entete: {
		titre: string;
		syntheseProjet: string;
		localisationStylisee: string;
	};
	expertiseVisuelle: string;
	metreEstime: {
		items: Array<{
			label: string;
			valeur: string;
			precision: string;
			description: string;
		}>;
	};
	chiffrage: { detailsGeneraux: SimulationDetail[] };
	scenariosDecouverte: Array<{
		risque: string;
		impact: string;
		probabilite: string;
		action: string;
	}>;
	conseilsTechniques: string[];
	fiabiliteEstimation: {
		niveauRisque: "STABLE" | "INCERTAIN" | "RISQUÉ";
		facteursLimitants: string[];
	};
}

interface SimulationGenerationResult {
	result: SimulationResult;
	fullPromptCapture: { system: string; user: string };
}

const MOCK_RESULTS: SimulationResult[] = [
	// Cas 0 : SDB standard
	{
		entete: {
			titre: "Rénovation Salle de Bain",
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

	// Cas 1 : Réparation robinet (urgence)
	{
		entete: {
			titre: "Réparation Robinet Cuisine",
			syntheseProjet: "Remplacement robinet mitigeur cuisine.",
			localisationStylisee: "Paris",
		},
		expertiseVisuelle:
			"Fuite robinet mitigeur, joint défaillant ou cartouche à remplacer.",
		metreEstime: { items: [] },
		chiffrage: {
			detailsGeneraux: [
				{
					item: "Forfait déplacement et prise en charge",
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

	// Cas 2 : Peinture appartement
	{
		entete: {
			titre: "Peinture Appartement Complet",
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

	// Cas 3 : LUXE Haussmannien
	{
		entete: {
			titre: "Rénovation Haussmannien Luxe",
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
					gamme: "haut",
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
					item: "Peinture plafonds + rosaces",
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

	// Cas 4 : Extension bois RE2020
	{
		entete: {
			titre: "Extension Ossature Bois RE2020",
			syntheseProjet:
				"Extension de 25m² en ossature bois avec isolation et électricité.",
			localisationStylisee: "Région parisienne",
		},
		expertiseVisuelle:
			"Jardin plat avec accès chantier dégagé, extension bois RE2020 envisageable.",
		metreEstime: {
			items: [
				{
					label: "Surface extension",
					valeur: "25",
					precision: "m²",
					description: "Surface habitable créée",
				},
				{
					label: "Bardage extérieur",
					valeur: "40",
					precision: "m²",
					description: "Surface bardage bois",
				},
				{
					label: "Toiture",
					valeur: "30",
					precision: "m²",
					description: "Surface toiture à couvrir",
				},
			],
		},
		chiffrage: {
			detailsGeneraux: [
				{
					item: "Terrassement + dalle béton",
					quantite: "25 m²",
					tempsEstime: 16,
					tauxHoraire: 60,
					fournitures: 2500,
					remarque: "Fouilles + coulage dalle 15cm armée.",
					gamme: "moyen",
				},
				{
					item: "Ossature bois + charpente",
					quantite: "25 m²",
					tempsEstime: 40,
					tauxHoraire: 65,
					fournitures: 6000,
					remarque: "Structure Douglas traité classe 3.",
					gamme: "moyen",
				},
				{
					item: "Couverture toiture bac acier",
					quantite: "30 m²",
					tempsEstime: 16,
					tauxHoraire: 60,
					fournitures: 2400,
					remarque: "Bac acier isolé, étanchéité garantie.",
					gamme: "moyen",
				},
				{
					item: "Isolation thermique RE2020",
					quantite: "25 m²",
					tempsEstime: 24,
					tauxHoraire: 55,
					fournitures: 3500,
					remarque: "Laine de roche R=6 murs + plancher.",
					gamme: "moyen",
				},
				{
					item: "Bardage bois extérieur",
					quantite: "40 m²",
					tempsEstime: 24,
					tauxHoraire: 58,
					fournitures: 3200,
					remarque: "Bardage douglas huilé naturel.",
					gamme: "moyen",
				},
				{
					item: "Menuiseries (baie + porte)",
					quantite: "2 unités",
					tempsEstime: 8,
					tauxHoraire: 65,
					fournitures: 4500,
					remarque: "Baie coulissante + porte d'entrée aluminium.",
					gamme: "moyen",
				},
				{
					item: "Électricité complète",
					quantite: "25 m²",
					tempsEstime: 16,
					tauxHoraire: 65,
					fournitures: 1800,
					remarque: "Tableau, prises, éclairage NF C 15-100.",
					gamme: "moyen",
				},
				{
					item: "Finitions intérieures",
					quantite: "1 forfait",
					tempsEstime: 16,
					tauxHoraire: 52,
					fournitures: 1200,
					remarque: "Placo, enduit, peinture blanche.",
					gamme: "moyen",
				},
			],
		},
		scenariosDecouverte: [
			{
				risque: "Sol instable nécessitant fondations renforcées",
				impact: "+3000€ à +8000€",
				probabilite: "faible",
				action: "Étude de sol G2 avant démarrage.",
			},
			{
				risque: "Réseaux enterrés (eau, gaz, électricité)",
				impact: "+500€ à +2000€",
				probabilite: "moyenne",
				action: "Déclaration DT-DICT obligatoire avant travaux.",
			},
			{
				risque: "Permis de construire requis (> 20m²)",
				impact: "+1000€ à +2500€ (architecte)",
				probabilite: "haute",
				action: "Vérifier PLU et déposer permis de construire.",
			},
		],
		conseilsTechniques: [
			"Déposer un permis de construire si surface > 20m².",
			"Réaliser une étude de sol avant coulage de dalle.",
			"Prévoir un pare-vapeur côté chaud pour éviter la condensation.",
		],
		fiabiliteEstimation: {
			niveauRisque: "INCERTAIN",
			facteursLimitants: [
				"Nature du sol inconnue",
				"Raccordements existants non vérifiés",
				"Démarches administratives non incluses",
			],
		},
	},
];

export async function mockRunSimulationGeneration(
	classification: ProjectClassification & { _mockIndex?: number },
): Promise<SimulationGenerationResult> {
	await new Promise((resolve) =>
		setTimeout(resolve, 8000 + Math.random() * 5000),
	);

	// Priorité : utiliser l'index propagé depuis mockAnalyzeProjectContext
	if (classification._mockIndex !== undefined) {
		const result = MOCK_RESULTS[classification._mockIndex] ?? MOCK_RESULTS[0];
		if (!result) throw new Error("No mock result available");
		return {
			result,
			fullPromptCapture: {
				system: "[MOCK] System prompt non généré en mode dev.",
				user: "[MOCK] User prompt non généré en mode dev.",
			},
		};
	}

	// Fallback : sélection par intent
	const pool =
		classification.intent === "REPARATION"
			? MOCK_RESULTS.filter((_, i) => i === 1)
			: MOCK_RESULTS.filter((_, i) => i !== 1);

	const picked =
		pool[Math.floor(Math.random() * pool.length)] ?? MOCK_RESULTS[0];
	if (!picked) throw new Error("No mock result available");

	return {
		result: picked,
		fullPromptCapture: {
			system: "[MOCK] System prompt non généré en mode dev.",
			user: "[MOCK] User prompt non généré en mode dev.",
		},
	};
}
