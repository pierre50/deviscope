// ============================================================
// RÉFÉRENTIEL DE PRIX PAR TYPE DE TRAVAUX (France 2025)
// À multiplier par coefficientTarif pour ajustement régional
// ============================================================

export interface WorkTypePrice {
	label: string;
	tva: number; // 0.055 ou 0.20
	tvaRaison: string;
	prixM2?: { min: number; max: number; unite: string };
	budgetTypique: { min: number; max: number; description: string };
	tauxHoraire: { min: number; max: number; metier: string }[];
	postesObligatoires: string[];
	postesOptionnels?: string[];
	prixUnitaires?: { label: string; min: number; max: number; unite: string }[];
	verification: string;
	aides?: string[];
	permis?: string;
}

export const workTypePricing: Record<string, WorkTypePrice> = {
	extension: {
		label: "Extension / Véranda / Sas",
		tva: 0.2,
		tvaRaison: "Construction neuve ou agrandissement",
		prixM2: {
			min: 800,
			max: 1500,
			unite: "€/m² TTC toutes fournitures incluses",
		},
		budgetTypique: {
			min: 15000,
			max: 35000,
			description: "Pour un sas/véranda de 6m² standard",
		},
		tauxHoraire: [
			{ min: 50, max: 65, metier: "Maçon" },
			{ min: 55, max: 70, metier: "Charpentier" },
			{ min: 60, max: 75, metier: "Menuisier alu/PVC" },
			{ min: 55, max: 65, metier: "Couvreur" },
		],
		postesObligatoires: [
			"Terrassement et fondations/dalle béton armé",
			"Ossature (charpente bois, métal ou maçonnerie)",
			"Menuiseries alu ou PVC avec vitrage double/triple",
			"Couverture (tuiles, polycarbonate, verre)",
			"Étanchéité raccordement façade existante",
			"Finitions intérieures (sol, peinture)",
			"Évacuation des eaux pluviales",
		],
		postesOptionnels: [
			"Électricité (éclairage, prises)",
			"Chauffage (radiateur, plancher chauffant)",
			"Volets roulants",
			"Store banne",
		],
		prixUnitaires: [
			{
				label: "Velux / fenêtre de toit",
				min: 800,
				max: 2000,
				unite: "€/unité posée",
			},
			{
				label: "Vitrage feuilleté sécurité",
				min: 150,
				max: 400,
				unite: "€/m²",
			},
			{ label: "Dalle béton armé", min: 80, max: 150, unite: "€/m²" },
		],
		verification:
			"totalTtcProbable ÷ surface doit être entre 800€ et 1500€/m². Pour 6m², total attendu entre 9600€ et 18000€ minimum. Si inférieur à 800€/m², des postes majeurs manquent.",
		permis:
			"Déclaration préalable obligatoire. Permis de construire si > 20m² ou zone protégée.",
	},

	salle_de_bain: {
		label: "Salle de bain",
		tva: 0.055,
		tvaRaison: "Rénovation logement > 2 ans",
		prixM2: { min: 800, max: 2000, unite: "€/m² TTC" },
		budgetTypique: {
			min: 4000,
			max: 20000,
			description: "4-6m² entrée/milieu de gamme",
		},
		tauxHoraire: [
			{ min: 55, max: 70, metier: "Carreleur" },
			{ min: 60, max: 75, metier: "Plombier" },
			{ min: 55, max: 65, metier: "Électricien" },
			{ min: 40, max: 50, metier: "Manœuvre" },
		],
		postesObligatoires: [
			"Dépose des équipements et évacuation",
			"Étanchéité SPEC/SEL zone douche obligatoire",
			"Plomberie (arrivées, évacuations, robinetterie)",
			"Carrelage sol et faïence murs",
			"Sanitaires (douche/baignoire, lavabo, WC)",
			"Électricité NF C 15-100 (zones humides)",
			"Ventilation VMC",
			"Finitions (joints silicone, miroir, accessoires)",
		],
		postesOptionnels: [
			"Sèche-serviettes",
			"Douche à l'italienne (surcoût receveur)",
			"Meuble vasque suspendu",
			"Éclairage LED encastré",
		],
		prixUnitaires: [
			{
				label: "Receveur douche à l'italienne",
				min: 300,
				max: 800,
				unite: "€/unité",
			},
			{ label: "Meuble vasque complet", min: 400, max: 2000, unite: "€/unité" },
			{ label: "WC suspendu", min: 400, max: 1200, unite: "€/unité posée" },
			{
				label: "Carrelage sol grès cérame",
				min: 30,
				max: 80,
				unite: "€/m² posé",
			},
			{ label: "Faïence murale", min: 25, max: 70, unite: "€/m² posée" },
		],
		verification:
			"Minimum 800€/m² TTC pour une rénovation complète. Une salle de bain 4m² ne peut pas être < 4000€ TTC si tout est refait.",
	},

	cuisine: {
		label: "Cuisine",
		tva: 0.055,
		tvaRaison: "Rénovation logement > 2 ans",
		budgetTypique: {
			min: 5000,
			max: 50000,
			description:
				"Entrée de gamme 5-10k€, milieu 10-20k€, haut de gamme 20-50k€",
		},
		tauxHoraire: [
			{ min: 55, max: 70, metier: "Poseur cuisine" },
			{ min: 60, max: 75, metier: "Plombier" },
			{ min: 55, max: 65, metier: "Électricien" },
		],
		postesObligatoires: [
			"Dépose ancienne cuisine",
			"Plomberie (arrivées eau, évacuation évier)",
			"Électricité (prises dédiées, hotte, four)",
			"Fourniture et pose meubles",
			"Plan de travail",
			"Crédence",
			"Électroménager (si inclus)",
			"Finitions",
		],
		postesOptionnels: [
			"Îlot central",
			"Hotte aspirante",
			"Carrelage sol",
			"Éclairage LED sous meubles",
		],
		prixUnitaires: [
			{
				label: "Cuisine complète entrée de gamme (IKEA, Confo)",
				min: 3000,
				max: 6000,
				unite: "€ fourniture seule",
			},
			{
				label: "Cuisine milieu de gamme",
				min: 6000,
				max: 15000,
				unite: "€ fourniture seule",
			},
			{
				label: "Cuisine haut de gamme",
				min: 15000,
				max: 50000,
				unite: "€ fourniture seule",
			},
			{ label: "Plan de travail stratifié", min: 200, max: 500, unite: "€/ml" },
			{
				label: "Plan de travail granit/quartz",
				min: 500,
				max: 1500,
				unite: "€/ml",
			},
		],
		verification:
			"Une cuisine complète posée ne peut pas être < 5000€ TTC. Ajouter 30-50% du prix fourniture pour la pose.",
	},

	toiture: {
		label: "Toiture / Charpente",
		tva: 0.055,
		tvaRaison: "Rénovation logement > 2 ans",
		prixM2: { min: 80, max: 250, unite: "€/m² TTC selon matériaux" },
		budgetTypique: {
			min: 10000,
			max: 40000,
			description: "100m² toiture tuiles standard",
		},
		tauxHoraire: [
			{ min: 55, max: 70, metier: "Couvreur" },
			{ min: 60, max: 75, metier: "Charpentier" },
			{ min: 50, max: 60, metier: "Zingueur" },
		],
		postesObligatoires: [
			"Échafaudage (15-25€/m²)",
			"Dépose ancienne couverture",
			"Vérification et traitement charpente",
			"Sous-toiture (écran HPV)",
			"Nouvelle couverture",
			"Zinguerie (gouttières, solins, faîtage)",
			"Raccords cheminée/lucarne",
			"Évacuation déchets",
		],
		postesOptionnels: [
			"Isolation toiture (sarking)",
			"Velux",
			"Nettoyage et hydrofugation",
			"Traitement charpente anti-insectes",
		],
		prixUnitaires: [
			{ label: "Tuiles terre cuite", min: 80, max: 130, unite: "€/m² posé" },
			{ label: "Ardoises naturelles", min: 150, max: 250, unite: "€/m² posé" },
			{ label: "Bac acier", min: 40, max: 80, unite: "€/m² posé" },
			{ label: "Échafaudage", min: 15, max: 25, unite: "€/m²" },
			{ label: "Gouttière PVC", min: 20, max: 35, unite: "€/ml posé" },
			{ label: "Gouttière zinc", min: 45, max: 80, unite: "€/ml posé" },
		],
		verification:
			"Minimum 80€/m² TTC hors échafaudage. Échafaudage à ajouter obligatoirement (15-25€/m²).",
	},

	facade: {
		label: "Façade / Ravalement",
		tva: 0.055,
		tvaRaison: "Rénovation logement > 2 ans",
		prixM2: { min: 45, max: 120, unite: "€/m² TTC échafaudage inclus" },
		budgetTypique: {
			min: 6000,
			max: 20000,
			description: "Maison 100m² de façade",
		},
		tauxHoraire: [
			{ min: 45, max: 60, metier: "Façadier" },
			{ min: 50, max: 65, metier: "Peintre façade" },
		],
		postesObligatoires: [
			"Échafaudage",
			"Nettoyage haute pression",
			"Traitement des fissures",
			"Enduit ou peinture façade",
			"Finitions (appuis fenêtres, soubassement)",
		],
		postesOptionnels: [
			"Hydrofugation",
			"ITE (isolation thermique extérieure)",
			"Remplacement joints",
		],
		prixUnitaires: [
			{
				label: "Ravalement enduit monocouche",
				min: 45,
				max: 80,
				unite: "€/m² échafaudage inclus",
			},
			{
				label: "Peinture façade",
				min: 30,
				max: 60,
				unite: "€/m² échafaudage inclus",
			},
			{ label: "ITE + enduit", min: 100, max: 250, unite: "€/m²" },
		],
		verification:
			"Minimum 45€/m² TTC échafaudage inclus. Échafaudage seul = 15-25€/m² soit minimum 1200€ pour 80m². Ne jamais sous-évaluer l'échafaudage.",
		permis: "Déclaration préalable souvent requise en zone protégée ou ABF.",
	},

	isolation: {
		label: "Isolation",
		tva: 0.055,
		tvaRaison: "Rénovation logement > 2 ans + éligible MaPrimeRénov",
		budgetTypique: {
			min: 1500,
			max: 25000,
			description: "Variable selon surface et type d'isolation",
		},
		tauxHoraire: [
			{ min: 40, max: 55, metier: "Isolateur" },
			{ min: 50, max: 65, metier: "Plaquiste (ITE)" },
		],
		postesObligatoires: [
			"Fourniture isolant",
			"Pose",
			"Pare-vapeur si nécessaire",
			"Finitions",
		],
		prixUnitaires: [
			{ label: "Combles perdus soufflage", min: 20, max: 50, unite: "€/m²" },
			{
				label: "Combles aménageables rouleaux",
				min: 30,
				max: 80,
				unite: "€/m²",
			},
			{ label: "ITE murs extérieurs", min: 100, max: 250, unite: "€/m²" },
			{ label: "ITI murs intérieurs", min: 35, max: 80, unite: "€/m²" },
			{ label: "Plancher bas", min: 20, max: 60, unite: "€/m²" },
		],
		verification:
			"Artisan RGE obligatoire pour bénéficier des aides. Toujours mentionner MaPrimeRénov et CEE dans les conseils.",
		aides: [
			"MaPrimeRénov (artisan RGE obligatoire)",
			"CEE (Certificats d'Économies d'Énergie)",
			"TVA réduite 5.5%",
			"Éco-PTZ",
		],
	},

	menuiserie: {
		label: "Menuiseries extérieures",
		tva: 0.055,
		tvaRaison: "Rénovation logement > 2 ans",
		budgetTypique: {
			min: 1000,
			max: 20000,
			description: "Variable selon nombre et type de menuiseries",
		},
		tauxHoraire: [{ min: 50, max: 65, metier: "Menuisier poseur" }],
		postesObligatoires: [
			"Dépose ancienne menuiserie",
			"Fourniture menuiserie",
			"Pose et calfeutrement",
			"Rebouchage et finitions",
		],
		postesOptionnels: ["Volets roulants", "Stores", "Grilles de défense"],
		prixUnitaires: [
			{
				label: "Fenêtre PVC double vitrage",
				min: 300,
				max: 600,
				unite: "€/unité fournie posée",
			},
			{
				label: "Fenêtre alu double vitrage",
				min: 500,
				max: 1200,
				unite: "€/unité fournie posée",
			},
			{
				label: "Fenêtre triple vitrage",
				min: 600,
				max: 1500,
				unite: "€/unité fournie posée",
			},
			{
				label: "Baie vitrée coulissante PVC",
				min: 800,
				max: 2000,
				unite: "€/unité fournie posée",
			},
			{
				label: "Porte d'entrée",
				min: 800,
				max: 3000,
				unite: "€/unité fournie posée",
			},
			{
				label: "Volet roulant électrique",
				min: 400,
				max: 800,
				unite: "€/unité posée",
			},
		],
		verification:
			"Prix minimum 300€ TTC par menuiserie posée. Ne jamais oublier le rebouchage et la finition autour.",
		aides: [
			"MaPrimeRénov si remplacement par vitrage performant (artisan RGE)",
			"CEE",
		],
	},

	amenagement_interieur: {
		label: "Aménagement intérieur / Combles",
		tva: 0.055,
		tvaRaison: "Rénovation logement > 2 ans",
		prixM2: { min: 400, max: 900, unite: "€/m² TTC pour combles aménagés" },
		budgetTypique: {
			min: 12000,
			max: 40000,
			description: "Combles 30-50m² avec Velux",
		},
		tauxHoraire: [
			{ min: 40, max: 55, metier: "Plaquiste" },
			{ min: 55, max: 65, metier: "Charpentier" },
			{ min: 55, max: 65, metier: "Électricien" },
		],
		postesObligatoires: [
			"Vérification et renforcement charpente si nécessaire",
			"Isolation thermique et phonique (plancher + rampants)",
			"Pare-vapeur",
			"Cloisons placo BA13",
			"Électricité (tableau divisionnaire, prises, éclairage)",
			"Revêtement sol (parquet, carrelage)",
			"Peinture",
			"Finitions (plinthes, encadrements)",
		],
		postesOptionnels: [
			"Velux (800-2000€/unité posée)",
			"Salle de bain dans les combles (+4000-8000€)",
			"Escalier d'accès (+2000-6000€)",
			"VMC double flux",
		],
		prixUnitaires: [
			{ label: "Velux standard posé", min: 800, max: 1500, unite: "€/unité" },
			{
				label: "Velux avec volet roulant",
				min: 1200,
				max: 2000,
				unite: "€/unité",
			},
			{
				label: "Cloison placo BA13",
				min: 35,
				max: 55,
				unite: "€/m² fourni posé",
			},
			{ label: "Isolation rampants laine", min: 30, max: 60, unite: "€/m²" },
		],
		verification:
			"Minimum 400€/m² TTC pour aménagement combles complet. Pour 30m², total attendu entre 12000€ et 27000€ TTC. Si inférieur, des postes majeurs manquent.",
	},

	gros_oeuvre: {
		label: "Gros œuvre / Démolition / Fondations",
		tva: 0.2,
		tvaRaison: "Construction neuve (5.5% si rénovation > 2 ans)",
		budgetTypique: {
			min: 5000,
			max: 50000,
			description: "Variable selon ampleur des travaux",
		},
		tauxHoraire: [
			{ min: 50, max: 70, metier: "Maçon" },
			{ min: 60, max: 80, metier: "Chef de chantier" },
			{ min: 35, max: 45, metier: "Manœuvre" },
		],
		postesObligatoires: [
			"Terrassement",
			"Fondations",
			"Élévation murs",
			"Dalle béton",
			"Évacuation déchets",
		],
		postesOptionnels: ["Coffrage", "Ferraillage", "Étanchéité fondations"],
		prixUnitaires: [
			{ label: "Terrassement", min: 30, max: 60, unite: "€/m³" },
			{ label: "Dalle béton armé", min: 80, max: 150, unite: "€/m²" },
			{ label: "Mur parpaing 20cm", min: 100, max: 180, unite: "€/m²" },
			{ label: "Mur brique", min: 150, max: 250, unite: "€/m²" },
			{ label: "Béton prêt à l'emploi", min: 80, max: 120, unite: "€/m³" },
		],
		verification:
			"Minimum 150€/m² TTC pour une dalle complète armée. Ne jamais oublier le terrassement et l'évacuation.",
		permis: "Permis de construire probable. Déclaration préalable au minimum.",
	},

	plomberie: {
		label: "Plomberie / Chauffage",
		tva: 0.055,
		tvaRaison: "Rénovation logement > 2 ans",
		budgetTypique: {
			min: 500,
			max: 20000,
			description: "Variable selon type d'installation",
		},
		tauxHoraire: [
			{ min: 60, max: 80, metier: "Plombier" },
			{ min: 65, max: 85, metier: "Chauffagiste" },
		],
		postesObligatoires: [
			"Dépose installation existante si remplacement",
			"Fourniture équipements",
			"Pose et raccordement",
			"Tests étanchéité",
		],
		prixUnitaires: [
			{
				label: "Chaudière gaz condensation posée",
				min: 2000,
				max: 5000,
				unite: "€",
			},
			{
				label: "Pompe à chaleur air/eau posée",
				min: 8000,
				max: 18000,
				unite: "€",
			},
			{
				label: "Chauffe-eau électrique 200L posé",
				min: 600,
				max: 1200,
				unite: "€",
			},
			{ label: "Radiateur acier posé", min: 300, max: 600, unite: "€/unité" },
			{ label: "Plancher chauffant", min: 40, max: 80, unite: "€/m²" },
			{
				label: "Remplacement robinetterie",
				min: 150,
				max: 400,
				unite: "€/point",
			},
		],
		verification:
			"Une chaudière posée ne peut pas être < 2000€ TTC. Une PAC ne peut pas être < 8000€ TTC posée.",
		aides: ["MaPrimeRénov pour PAC et chaudière biomasse", "CEE", "Éco-PTZ"],
	},

	electricite: {
		label: "Électricité",
		tva: 0.055,
		tvaRaison: "Rénovation logement > 2 ans",
		budgetTypique: {
			min: 500,
			max: 15000,
			description: "Variable selon ampleur",
		},
		tauxHoraire: [{ min: 55, max: 75, metier: "Électricien" }],
		postesObligatoires: [
			"Fourniture matériel",
			"Pose et câblage",
			"Test et mise en service",
			"Certificat de conformité Consuel si mise aux normes",
		],
		prixUnitaires: [
			{
				label: "Tableau électrique complet posé",
				min: 800,
				max: 2500,
				unite: "€",
			},
			{
				label: "Point électrique (prise/inter)",
				min: 80,
				max: 150,
				unite: "€/point",
			},
			{
				label: "Mise aux normes complète maison",
				min: 3000,
				max: 10000,
				unite: "€ selon surface",
			},
			{ label: "Borne de recharge VE", min: 800, max: 2000, unite: "€ posée" },
			{ label: "Domotique (pack maison)", min: 3000, max: 15000, unite: "€" },
		],
		verification:
			"Mise aux normes complète minimum 3000€ TTC. Un tableau seul minimum 800€ TTC posé.",
	},

	renovation_interieure: {
		label: "Rénovation intérieure",
		tva: 0.055,
		tvaRaison: "Rénovation logement > 2 ans",
		prixM2: { min: 200, max: 600, unite: "€/m² TTC rénovation complète" },
		budgetTypique: {
			min: 10000,
			max: 100000,
			description: "Variable selon surface et ampleur",
		},
		tauxHoraire: [{ min: 40, max: 80, metier: "Selon corps de métier" }],
		postesObligatoires: [
			"Dépose et démolition",
			"Préparation supports",
			"Revêtements sol et murs",
			"Peinture",
			"Finitions",
			"Nettoyage chantier",
		],
		postesOptionnels: [
			"Plomberie",
			"Électricité",
			"Menuiseries intérieures",
			"Isolation",
		],
		verification:
			"Rénovation complète minimum 200€/m² TTC. En dessous, des postes majeurs manquent.",
	},
};

// ============================================================
// FONCTION D'INJECTION DANS LE PROMPT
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
			`- Tarif au m² : ${Math.round(pricing.prixM2.min * coef)}-${Math.round(pricing.prixM2.max * coef)}${pricing.prixM2.unite} ${ajustement}`,
		);
	}

	lines.push(
		`- Budget typique : ${Math.round(pricing.budgetTypique.min * coef).toLocaleString("fr-FR")}€ à ${Math.round(pricing.budgetTypique.max * coef).toLocaleString("fr-FR")}€ TTC ${ajustement}`,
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

	if (pricing.aides?.length) {
		lines.push(
			``,
			`⚠️ AIDES OBLIGATOIRES À MENTIONNER dans conseilsTechniques :`,
		);
		for (const aide of pricing.aides) {
			lines.push(`💰 ${aide}`);
		}
	}

	if (pricing.permis) {
		lines.push(``, `⚠️ RÉGLEMENTATION : ${pricing.permis}`);
	}

	// Vérification avec surface si disponible
	lines.push(``, `🚨 VÉRIFICATION OBLIGATOIRE AVANT ENVOI :`);
	lines.push(`→ ${pricing.verification}`);

	if (surface && pricing.prixM2) {
		const minTotal = Math.round(surface * pricing.prixM2.min * coef);
		const maxTotal = Math.round(surface * pricing.prixM2.max * coef);
		lines.push(
			`→ Pour ${surface}m² détectés : total TTC attendu entre ${minTotal.toLocaleString("fr-FR")}€ et ${maxTotal.toLocaleString("fr-FR")}€`,
			`→ Si ton total est hors de cette fourchette, RECOMMENCE et vérifie les postes`,
		);
	}

	lines.push(``);

	return lines.join(`\n`);
};

export const getWorkTypeInstructions = (
	workTypes: string[],
	coefficientTarif: number = 1.0,
	surface?: number,
): string => {
	if (!workTypes.length) return "";
	return workTypes
		.map((wt) => getSingleWorkTypeInstruction(wt, coefficientTarif, surface))
		.join("\n");
};

export function detectWorkTypeFromText(description?: string): string[] {
	if (!description) return [];
	const text = description.toLowerCase();
	const types: string[] = [];

	if (text.match(/combles|velux|mansarde/)) types.push("amenagement_interieur");
	if (text.match(/sas|véranda|veranda|extension|agrandissement/))
		types.push("extension");
	if (text.match(/salle de bain|douche|baignoire/)) types.push("salle_de_bain");
	if (text.match(/toiture|toit|tuile|ardoise/)) types.push("toiture");
	if (text.match(/façade|facade|ravalement|enduit/)) types.push("facade");
	if (text.match(/fenêtre|fenetre|porte|volet|baie vitr/))
		types.push("menuiserie");
	if (text.match(/isolat|isoler|laine de verre/)) types.push("isolation");
	if (text.match(/cuisine/)) types.push("cuisine");
	if (text.match(/électricité|electricite|tableau|câblage/))
		types.push("electricite");
	if (text.match(/plomberie|chaudière|chauffage|radiateur/))
		types.push("plomberie");
	if (text.match(/démolition|mur porteur|terrassement|fondation/))
		types.push("gros_oeuvre");
	if (text.match(/cloison|placo|faux plafond/))
		types.push("amenagement_interieur");
	if (text.match(/parquet|peinture|papier peint/))
		types.push("renovation_interieure");

	return types.length > 0 ? [...new Set(types)] : ["renovation_interieure"];
}
