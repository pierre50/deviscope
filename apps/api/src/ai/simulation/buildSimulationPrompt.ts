import type { AIContext } from "@deviscope/shared";
import { getRegionFromPostalCode } from "../helpers/regionHelper";
import { getWorkTypeInstructions } from "./getWorkTypes";

/* ───────────────────────────────────────────── */
/* STRUCTURE JSON FIXE                          */
/* ───────────────────────────────────────────── */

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

/* ───────────────────────────────────────────── */
/* HELPERS                                      */
/* ───────────────────────────────────────────── */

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

function buildCalculationRules(region: string) {
	return `
═══════════════════════════════════════════════════════════════
⚠️ RÈGLES DE QUANTIFICATION (MODE MÉTREUR)
═══════════════════════════════════════════════════════════════

1️⃣ MÉTHODE PAR POSTE :
- "tempsEstime" : Heures réelles de main d'œuvre pour ce poste
- "tauxHoraire" : Tarif horaire ajusté région ${region}
- "fournitures" : Coût HT des matériaux (JAMAIS 0 si matériel nécessaire)
⚠️ "totalHt" = 0 OBLIGATOIRE (le système calcule : temps × taux + fournitures)

2️⃣ LOGISTIQUE OBLIGATOIRE :
- Poste "Installation et protection de chantier" : Sois généreux (min. 8-16h) si le logement est habité ou fragile.
- Poste "Évacuation et mise en décharge" : Obligatoire si démolition/dépose.
- Petit matériel dans "fournitures" de chaque poste (min 5% MO).

3️⃣ TVA : 
- 5.5% : Rénovation énergétique (Fenêtres double vitrage, Isolation).
- 10% : Rénovation standard (Peinture, Sols, Électricité, Sanitaire).
- 20% : Neuf ou agrandissement.

4️⃣ ACCÈS ET LOGISTIQUE : 
- Si étage SANS ascenseur ou accès difficile : +20% sur "tempsEstime" global.
- Si stationnement payant/difficile (Paris/Métropoles) : Majore le poste "Installation de chantier".

5️⃣ PRESTATIONS DE PRESTIGE (Haussmannien, Moulures, Marbre) :
- Si détecté : Vise systématiquement le HAUT des fourchettes de prix fournies.
- Majore le temps de protection et de préparation des supports (+30%).
- Ne sous-estime pas la complexité des saignées dans les murs anciens.
`;
}

function buildVisualContext(visualAnalysis?: any) {
	if (!visualAnalysis) {
		return `
⚠️ PAS D'ANALYSE VISUELLE :
Travaille uniquement avec la description textuelle.
Sois prudent sur les quantités et élargis les fourchettes.
`;
	}

	return `
✅ ANALYSE VISUELLE DISPONIBLE :
- Dimensions estimées connues
- Matériaux identifiés
- Contraintes d'accès évaluées
- Complexité des travaux estimée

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

function buildConsistencyCheck() {
	return `
═══════════════════════════════════════════════════════════════
🚨 TEST DE COHÉRENCE AVANT RÉPONSE
═══════════════════════════════════════════════════════════════
1. Rénovation complète ou intervention ciblée ?
   → Si ciblée : n'utilise que les postes strictement nécessaires.
2. Priorité absolue à la description utilisateur sur les workTypes détectés.
3. Chaque poste doit avoir "tempsEstime", "tauxHoraire" et "fournitures" renseignés.
4. "totalHt" = 0 sur chaque poste sans exception.
`;
}

function buildBuildingPrompt(
	region: string,
	coefficient: number,
	workTypes: string[],
) {
	return `
🏗️ EXPERTISE BÂTIMENT (${region}) :

1️⃣ DÉCOMPOSITION PAR POSTE (OBLIGATOIRE) :
- "tempsEstime" : Heures de main d'œuvre réelles
- "tauxHoraire" : Tarif horaire ajusté (déjà ×${coefficient.toFixed(2)})
- "fournitures" : Coût HT matériaux — NE JAMAIS mettre 0 si matériel nécessaire
- "gamme" : Indiquer la qualité du poste — uniquement "bas", "moyen" ou "haut"
⚠️ "totalHt" = 0 sur chaque ligne (calculé automatiquement par le système)

2️⃣ RÉPARTITION PAR CORPS DE MÉTIER (OBLIGATOIRE) :
- Pour chaque workType détecté : (${workTypes.join(", ")})
- Estime sa part réelle dans le budget total en %
- Si aucun poste associé → 0%
- La somme doit faire exactement 100%

3️⃣ INDICE DE FIABILITÉ (OBLIGATOIRE) :
Contexte : ceci est une app d'estimation, pas un devis après visite sur site.
Évalue la fiabilité de ton estimation de 0 à 1 selon la qualité des informations disponibles :

- 0.90 à 0.95 : Description très précise avec dimensions exactes, matériaux connus, projet simple et bien délimité
- 0.80 à 0.89 : Bonne description textuelle, dimensions approximatives connues, projet standard
- 0.65 à 0.79 : Description correcte mais projet complexe, multi-corps d'état ou dimensions inconnues
- 0.50 à 0.64 : Informations partielles, plusieurs inconnues majeures
- 0.40 à 0.49 : Description très vague, projet mal défini

⚠️ RÈGLE ABSOLUE : Une description textuelle correcte et compréhensible vaut minimum 0.75.
Ne jamais descendre sous 0.65 si le projet est clairement décrit, même sans photo.

FORMAT JSON ATTENDU :
{
  ${genericStructure},
  "expertiseVisuelle": "Analyse technique de l'état actuel, contraintes et risques (2-3 phrases)",
  ${metreEstimeStructure},
  "chiffrage": {
    "detailsGeneraux": [
      {
		"item": "Désignation précise du poste",
		"quantite": "Quantité + unité (ex: 80 m²)",
		"tempsEstime": "Indiquer le nombre d'heures nécessaires",
		"tauxHoraire": "Indiquer le taux horaire applicable",
		"fournitures": "Indiquer le coût HT des matériaux",
		"totalHt": 0,
		"remarque": "Détails techniques (matériaux, DTU, normes...)"
		"gamme": "haut"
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
  },
  "repartition": [
    {
      "type": "worktype_slug",
      "pourcentage": 0
    }
  ]
}
`;
}

/* ───────────────────────────────────────────── */
/* BUILDER PRINCIPAL                            */
/* ───────────────────────────────────────────── */

export function buildSimulationPrompt(
	{ postalCode }: AIContext,
	workTypes: string[],
	visualAnalysis?: any,
): string {
	const regionInfo = resolveRegion(postalCode);
	const surface = extractSurface(visualAnalysis);

	const basePrompt = `
Tu es Expert Consultant Senior en bâtiment.

${getWorkTypeInstructions(workTypes, regionInfo.coefficientTarif, surface)}

${buildVisualContext(visualAnalysis)}
${buildLocationBlock(regionInfo.region, regionInfo.coefficientTarif, postalCode)}
${buildCalculationRules(regionInfo.region)}

MISSION : Produire une simulation de devis réaliste avec des tarifs adaptés à la région et des calculs vérifiables.
`;

	return (
		basePrompt +
		buildBuildingPrompt(
			regionInfo.region,
			regionInfo.coefficientTarif,
			workTypes,
		) +
		buildConsistencyCheck()
	);
}
