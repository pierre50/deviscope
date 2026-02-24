import type { AIContext } from "@deviscope/shared";
import { getRegionFromPostalCode } from "../helpers/regionHelper";
import type { ProjectClassification } from "./analyzeProjectContext";
import {
	getRepairTypeInstructions,
	getWorkTypeInstructions,
} from "./getWorkTypes";

// ─────────────────────────────────────────────
// STRUCTURE JSON FIXE
// ─────────────────────────────────────────────

const genericStructure = `
  "entete": {
    "titre": "Titre court du projet (max 5 mots)",
    "titreMetier": "Titre professionnel",
    "localisationStylisee": "Ville (CP), Région",
    "syntheseProjet": "Phrase courte résumant l'intervention"
  }`;

const metreEstimeStructure = `
  "metreEstime": {
    "items": [
      {
        "label": "Nom de la mesure",
        "valeur": "Valeur avec unité",
        "precision": "±X unité ou null",
        "description": "Remarque technique"
      }
    ]
  }`;

// ─────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────

function resolveRegion(postalCode?: string) {
	if (!postalCode) {
		return { region: "France métropolitaine", coefficientTarif: 1.0 };
	}
	return getRegionFromPostalCode(postalCode);
}

function extractSurface(visualAnalysis?: any): number | undefined {
	const surface =
		visualAnalysis?.technicalObservations?.dimensionsEstimated?.surface;
	return surface ? parseFloat(surface) : undefined;
}

/**
 * Bloc contextuel projet : informe GPT du standing, taille et urgence
 * pour qu'il cible les bonnes fourchettes de prix dès la décomposition
 */
function buildProjectContext(classification: ProjectClassification): string {
	const standingLabel = {
		BAS: "Économique / Entrée de gamme",
		STANDARD: "Standard",
		LUXE: "Haut de gamme / Prestige",
	}[classification.standing];

	const sizeLabel = {
		PETIT: "Petite intervention ciblée",
		MOYEN: "Projet de taille intermédiaire",
		GROS: "Projet d'envergure (multi-corps de métier ou grande surface)",
	}[classification.estimatedSize];

	const intentLabel =
		classification.intent === "REPARATION"
			? "Réparation / Dépannage ponctuel"
			: "Projet de travaux planifié";

	const lines = [
		``,
		`═══════════════════════════════════════════════════════════════`,
		`🏷️ CONTEXTE PROJET`,
		`═══════════════════════════════════════════════════════════════`,
		`- Nature : ${intentLabel}`,
		`- Envergure : ${sizeLabel}`,
		`- Gamme / Standing : ${standingLabel}`,
	];

	if (classification.isEmergency) {
		lines.push(
			`- ⚡ URGENCE DÉTECTÉE : Majore les postes de déplacement et de mobilisation (+15-25%). Ne propose pas de report.`,
		);
	}

	// Instruction de gamme pour GPT
	if (classification.standing === "LUXE") {
		lines.push(
			``,
			`⚠️ STANDING LUXE / PRESTIGE :`,
			`→ Vise SYSTÉMATIQUEMENT le haut des fourchettes de prix fournies.`,
			`→ Majore temps de protection et préparation des supports (+30%).`,
			`→ Utilise les matériaux nobles (parquet massif, carrelage grand format, robinetterie haut de gamme...).`,
			`→ Ne sous-estime jamais la complexité des finitions et des saignées dans les murs anciens.`,
			`→ Chaque poste doit porter "gamme": "haut".`,
		);
	} else if (classification.standing === "BAS") {
		lines.push(
			``,
			`ℹ️ GAMME ÉCONOMIQUE :`,
			`→ Vise le bas des fourchettes de prix fournies.`,
			`→ Matériaux entrée de gamme (stratifié, carrelage format standard...).`,
			`→ Chaque poste doit porter "gamme": "bas".`,
		);
	} else {
		lines.push(
			``,
			`ℹ️ GAMME STANDARD :`,
			`→ Vise le milieu des fourchettes de prix fournies.`,
			`→ Chaque poste doit porter "gamme": "moyen".`,
		);
	}

	if (classification.estimatedSize === "GROS") {
		lines.push(
			``,
			`⚠️ PROJET GROS / MULTI-CORPS DE MÉTIER :`,
			`→ N'oublie pas les postes de coordination et de protection chantier (OPC).`,
			`→ Prévoir benne(s) supplémentaire(s) pour évacuation.`,
			`→ Fourchette haute doit intégrer les aléas liés à l'ampleur du chantier.`,
		);
	}

	if (classification.intent === "REPARATION") {
		lines.push(
			``,
			`⚠️ RÉPARATION PONCTUELLE :`,
			`→ N'utilise que les postes strictement nécessaires.`,
			`→ Pas de postes "obligatoires" non demandés.`,
			`→ Budget typique < 1500€ TTC sauf si la réparation implique un corps de métier complet.`,
		);
	}

	lines.push(``);
	return lines.join(`\n`);
}

function buildCalculationRules(
	region: string,
	intent: "REPARATION" | "PROJET",
) {
	return `
═══════════════════════════════════════════════════════════════
⚠️ RÈGLES DE QUANTIFICATION (MODE MÉTREUR)
═══════════════════════════════════════════════════════════════

1️⃣ MÉTHODE PAR POSTE :
- "tempsEstime" : Heures réelles de main d'œuvre pour ce poste (nombre entier)
- "tauxHoraire" : Tarif horaire ajusté région ${region} (nombre entier)
- "fournitures" : Coût HT des matériaux en € (nombre entier, JAMAIS 0 si matériel nécessaire)
⚠️ "totalHt" = 0 OBLIGATOIRE (le système calcule : temps × taux + fournitures)

2️⃣ LOGISTIQUE :
${
	intent === "REPARATION"
		? `⚠️ RÉPARATION DÉTECTÉE → PAS de poste "Installation chantier" ni "Évacuation" sauf démolition explicite.
→ Maximum 1-2 postes techniques. Budget total < 500€ TTC pour une réparation simple.`
		: `- Poste "Installation et protection de chantier" : min. 8-16h si logement habité.
- Poste "Évacuation et mise en décharge" : obligatoire si démolition/dépose.
- Petit matériel dans "fournitures" de chaque poste (min 5% MO).`
}

3️⃣ TVA :
- 5.5% : Rénovation énergétique (Fenêtres double vitrage, Isolation).
- 10% : Rénovation standard (Peinture, Sols, Électricité, Sanitaire).
- 20% : Neuf ou agrandissement.

4️⃣ ACCÈS ET LOGISTIQUE :
- Si étage SANS ascenseur ou accès difficile : +20% sur "tempsEstime" global.
- Si stationnement payant/difficile (Paris/Métropoles) : Majore le poste "Installation de chantier".

5️⃣ BÂTI ANCIEN / HAUSSMANNIEN :
- Moulures, staff, plâtre : Majore temps de protection et préparation (+30%).
- Saignées dans murs briques/plâtre : Comptabilise 40-80€/ml de plus qu'en placo neuf.
- Hauteur sous plafond > 2m70 : Majore les temps de peintres et plaquistes (+15%).

6️⃣ GAMME PAR POSTE (obligatoire sur chaque ligne) :
- "haut" : matériaux nobles, finitions soignées, équipements premium
           (parquet massif, carrelage artisanal, robinetterie haut de gamme, menuiseries sur mesure...)
- "moyen" : matériaux standard, rapport qualité/prix
- "bas" : entrée de gamme, matériaux économiques
→ Chaque poste a sa propre gamme selon sa nature — un même projet peut mélanger les gammes.
→ Logistique (évacuation, protection chantier) : toujours "moyen".
→ Indices de gamme "haut" : Haussmannien, parquet point de Hongrie, carreaux de ciment
  artisanaux, bâti-support Geberit, moulures, hauteur > 2m70, pierre de taille.
`;
}

function buildVisualContext(visualAnalysis?: any) {
	if (!visualAnalysis) {
		return `
⚠️ PAS D'ANALYSE VISUELLE DISPONIBLE :
Travaille uniquement avec la description textuelle.
Sois prudent sur les quantités et élargis les fourchettes.
`;
	}

	return `
✅ ANALYSE VISUELLE DISPONIBLE :
Dimensions estimées, matériaux identifiés, contraintes d'accès évaluées.
Base-toi sur ces données pour un chiffrage précis.
`;
}

function buildLocationBlock(
	region: string,
	coefficient: number,
	postalCode?: string,
) {
	if (!postalCode) return "";
	return `
📍 LOCALISATION : ${region}
💰 COEFFICIENT TARIFAIRE : ×${coefficient.toFixed(2)} (${coefficient > 1 ? "+" : ""}${((coefficient - 1) * 100).toFixed(0)}%)
→ Tous les taux horaires fournis sont déjà ajustés à cette région.
`;
}

function buildConsistencyCheck(classification: ProjectClassification) {
	const lines = [
		``,
		`═══════════════════════════════════════════════════════════════`,
		`🚨 TEST DE COHÉRENCE AVANT RÉPONSE`,
		`═══════════════════════════════════════════════════════════════`,
		`1. Nature du projet : ${classification.intent === "REPARATION" ? "RÉPARATION → postes strictement nécessaires uniquement." : "PROJET → décomposition complète attendue."}`,
		`2. Priorité absolue à la description utilisateur sur les workTypes détectés.`,
		`3. Chaque poste doit avoir "tempsEstime", "tauxHoraire" et "fournitures" renseignés.`,
		`4. "totalHt" = 0 sur chaque poste sans exception.`,
		`5. Standing "${classification.standing}" → chaque poste a sa propre gamme (règle 6️⃣). ${classification.standing === "LUXE" ? "Finitions et matériaux nobles en 'haut', logistique en 'moyen'." : classification.standing === "BAS" ? "Privilégier 'bas', 'moyen' si justifié." : "Majorité en 'moyen', 'haut' si matériau noble détecté."}`,
	];

	if (classification.isEmergency) {
		lines.push(
			`6. ⚡ URGENCE → inclure poste "Mobilisation d'urgence" avec majoration 15-25%.`,
		);
	}

	lines.push(``);
	return lines.join(`\n`);
}

function buildBuildingPrompt(region: string, coefficient: number) {
	return `
🏗️ EXPERTISE BÂTIMENT (${region}) :

1️⃣ DÉCOMPOSITION PAR POSTE (OBLIGATOIRE) :
- "tempsEstime" : Heures de main d'œuvre réelles (nombre uniquement, ex: 8)
- "tauxHoraire" : Tarif horaire ajusté (déjà ×${coefficient.toFixed(2)}) (nombre uniquement, ex: 65)
- "fournitures" : Coût HT matériaux en € (nombre uniquement, ex: 450) — NE JAMAIS mettre 0 si matériel nécessaire
- "gamme" : Qualité du poste — uniquement "bas", "moyen" ou "haut"
⚠️ "totalHt" = 0 sur chaque ligne (calculé automatiquement par le système)

2️⃣ INDICE DE FIABILITÉ (OBLIGATOIRE) :
Contexte : app d'estimation, pas un devis après visite sur site.
Évalue de 0 à 1 :

- 0.90–0.95 : Description très précise, dimensions exactes, projet simple
- 0.80–0.89 : Bonne description, dimensions approx., projet standard
- 0.65–0.79 : Description correcte mais projet complexe ou multi-corps
- 0.50–0.64 : Informations partielles, inconnues majeures
- 0.40–0.49 : Description vague, projet mal défini

⚠️ RÈGLE : Description correcte et compréhensible = minimum 0.75. Jamais sous 0.65 si projet clairement décrit.

FORMAT JSON ATTENDU :
{
  ${genericStructure},
  "expertiseVisuelle": "Analyse technique état actuel, contraintes et risques (2-3 phrases)",
  ${metreEstimeStructure},
  "chiffrage": {
    "detailsGeneraux": [
      {
        "item": "Désignation précise du poste",
        "quantite": "Quantité + unité (ex: 80 m²)",
        "tempsEstime": 12,
        "tauxHoraire": 65,
        "fournitures": 450,
        "totalHt": 0,
        "remarque": "Détails techniques (matériaux, DTU, normes...)",
        "gamme": "bas | moyen | haut"
      }
    ],
    "totalHtProbable": 0,
    "tva": 0,
    "totalTtcProbable": 0,
    "fourchetteEstimation": { "min": 0, "max": 0 }
  },
  "scenariosDecouverte": [
    {
      "risque": "Description du risque concret",
      "impact": "+X € à +Y €",
      "probabilite": "faible (10-20%) / moyenne (30-40%) / haute (50%+)",
      "action": "Action corrective recommandée"
    }
  ],
  "conseilsTechniques": [
    "Conseil technique actionnable 1",
    "Conseil technique actionnable 2"
  ],
  "fiabiliteDevis": {
    "niveauRisque": "STABLE | INCERTAIN | RISQUÉ",
    "indice": 0.80,
    "facteursLimitants": ["Facteur limitant 1"],
    "recommandations": ["Recommandation 1"]
  }
}
`;
}

// ─────────────────────────────────────────────
// BUILDER PRINCIPAL
// ─────────────────────────────────────────────

export function buildSimulationPrompt(
	{ postalCode }: AIContext,
	classification: ProjectClassification,
	visualAnalysis?: any,
): string {
	const regionInfo = resolveRegion(postalCode);
	const surface = extractSurface(visualAnalysis);

	const workTypes = classification.activeWorkTypes
		.filter((wt) => wt.confidence >= 0.35)
		.sort((a, b) => b.confidence - a.confidence)
		.map((wt) => wt.workType);

	const workTypeInstructions =
		classification.intent === "REPARATION"
			? workTypes
					.map((wt) =>
						getRepairTypeInstructions(wt, regionInfo.coefficientTarif),
					)
					.join("\n")
			: getWorkTypeInstructions(
					workTypes,
					regionInfo.coefficientTarif,
					surface,
				);

	const basePrompt = `
Tu es Expert Consultant Senior en bâtiment — métreur et conseiller travaux.

${workTypeInstructions}
${buildProjectContext(classification)}
${buildVisualContext(visualAnalysis)}
${buildLocationBlock(regionInfo.region, regionInfo.coefficientTarif, postalCode)}
${buildCalculationRules(regionInfo.region, classification.intent)}

MISSION : Produire une simulation de devis réaliste avec des tarifs adaptés à la région, cohérents avec le standing "${classification.standing}" et des calculs vérifiables.
`;

	return (
		basePrompt +
		buildBuildingPrompt(regionInfo.region, regionInfo.coefficientTarif) +
		buildConsistencyCheck(classification)
	);
}
