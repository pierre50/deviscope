import type { AIContext } from "@deviscope/shared";
import {
	getRepairTypeInstructions,
	getWorkTypeInstructions,
} from "../helpers/getWorkTypes";
import { getRegionFromPostalCode } from "../helpers/regionHelper";
import type { ProjectClassification } from "./analyzeProjectContext";

// ─────────────────────────────────────────────
// STRUCTURE JSON FIXE
// ─────────────────────────────────────────────

const genericStructure = `"entete":{ "titre":string(max 5 mots), "titreMetier":string, "localisationStylisee":string, "syntheseProjet":string }`;
const metreEstimeStructure = `"metreEstime":{ "items":[{ "label":string, "valeur":string, "precision":string|null, "description":string }] }`;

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

function buildProjectContext(classification: ProjectClassification): string {
	const { standing, estimatedSize, intent, isEmergency } = classification;

	return `
### CONTEXTE PROJET
- Intention : ${intent} | Taille : ${estimatedSize} | Gamme : ${standing}
${isEmergency ? "- URGENCE : Oui (+25% main d'œuvre, ligne dédiée 'Appel d'urgence'). Matériaux au prix du marché." : ""}

### RÈGLES PAR GAMME
- LUXE : Prix haut de gamme. +30% temps de préparation. Matériaux nobles uniquement. Gamme : "haut".
- STANDARD : Prix milieu de gamme. Gamme : "moyen".
- BAS : Prix économique. Gamme : "bas".

${intent === "REPARATION" ? "- MODE DÉPANNAGE : Min 1, Max 3 lignes. Budget cible < 1 500 €." : ""}
${estimatedSize === "GROS" ? "- PROJET IMPORTANT : Inclure coordination (OPC) et bennes à déchets." : ""}
`.trim();
}

function buildCalculationRules(
	region: string,
	intent: "REPARATION" | "PROJET",
) {
	if (intent === "REPARATION")
		return `
### RÈGLES DÉPANNAGE
1. STRUCTURE :
   - Ligne 1 : "Forfait Déplacement et Prise en charge" — PRIX FIXE, PAS un taux horaire.
     * Sans urgence : { "tempsEstime": 0, "tauxHoraire": 0, "fournitures": 65, "remarque": "Déplacement et diagnostic inclus." }
     * Avec urgence : { "tempsEstime": 0, "tauxHoraire": 0, "fournitures": 90, "remarque": "Intervention urgente, mobilisation prioritaire." }
     * Ne JAMAIS mettre tempsEstime=1 et tauxHoraire=115 sur cette ligne. C'est un forfait fixe.
     * Ne JAMAIS mentionner "urgence" dans la remarque si isEmergency = false.
   - Lignes 2–3 : Main d'œuvre technique + Fournitures.
2. FOURNITURES :
   - Consommables (joints, siphons) : < 50€ HT.
   - Équipements : Prix du marché. Si > 100€, nommer l'équipement précisément.
3. LOGIQUE URGENCE :
   - Aucun impact sur les prix des matériaux.
   - Impact UNIQUEMENT sur "fournitures" du Forfait Déplacement (ligne 1) et "tauxHoraire" des lignes suivantes (+25%).
`;

	return `
### RÈGLES DE QUANTIFICATION (MODE ESTIMATEUR)
1. MÉTHODE :
   - "tempsEstime" : Heures réelles de main d'œuvre (entier).
   - "tauxHoraire" : Ajusté pour ${region} (entier).
   - "fournitures" : Coût matériaux HT (entier, JAMAIS 0 si nécessaire).

2. LOGISTIQUE :
   - "Installation et protection de chantier" : 8–16h min si local habité.
   - "Évacuation et mise en décharge" : Obligatoire pour démolition/dépose.
   - Petites fournitures : Inclure dans "fournitures" de chaque ligne (min 5% de la main d'œuvre).

3. ACCÈS ET CHANTIER :
   - Sans ascenseur / Accès difficile : +20% "tempsEstime" global.
   - Stationnement difficile (Paris/Ville) : Augmenter le budget "Installation de chantier".

4. BÂTIMENTS ANCIENS / HAUSSMANNIENS :
   - Moulures/Staff/Plâtre : +30% temps de préparation et protection.
   - Saignées murales (brique/plâtre) : +40–80€/ml vs cloison sèche.
   - Hauteur sous plafond > 2,7m : +15% main d'œuvre peinture/plâtrerie.

5. GAMME PAR LIGNE (OBLIGATOIRE) :
   - "haut" : Matériaux nobles (parquet massif, carrelage artisan, robinetterie premium, menuiserie sur mesure).
   - "moyen" : Rapport qualité/prix standard.
   - "bas" : Entrée de gamme / Économique.
   * NOTE : La logistique est toujours "moyen". Indicateurs LUXE : Haussmann, Point de Hongrie, Geberit, Pierre, Hauts plafonds.
`;
}

function buildVisualContext(visualAnalysis?: any) {
	if (!visualAnalysis) {
		return `
### AUCUNE DONNÉE VISUELLE
- Travailler uniquement depuis la description textuelle de l'utilisateur.
- Augmenter les marges de sécurité et les fourchettes de prix.
`;
	}

	return `
### ANALYSE VISUELLE ACTIVE
- Utiliser les dimensions estimées, matériaux identifiés et contraintes d'accès depuis les Données Techniques pour une haute précision.
`;
}

function buildLocationBlock(region: string, postalCode?: string) {
	if (!postalCode) return "";
	return `
### LOCALISATION : ${region}
- Tous les taux horaires doivent être ajustés pour cette zone géographique.
`;
}

function buildBuildingPrompt(region: string, coefficient: number) {
	return `
### MISSION ESTIMATEUR SENIOR (${region})
Coefficient : x${coefficient.toFixed(2)} (Déjà appliqué aux tarifs).

1. RÈGLES DE DÉCOMPOSITION :
- "tempsEstime" : Entier (heures).
- "tauxHoraire" : Entier (taux régional).
- "fournitures" : Entier (coût matériaux, JAMAIS 0).
- "gamme" : "bas" | "moyen" | "haut".

2. STRUCTURE JSON ATTENDUE :
{
  ${genericStructure},
  "expertiseVisuelle": "Analyse technique concise (max 20 mots, en français)",
  ${metreEstimeStructure},
  "chiffrage": {
    "detailsGeneraux": [
      {
        "item": "Désignation en français",
        "quantite": "Valeur + Unité",
        "tempsEstime": number,
        "tauxHoraire": number,
        "fournitures": number,
        "remarque": "Détails techniques / normes",
        "gamme": "bas"|"moyen"|"haut"
      }
    ]
  },
  "scenariosDecouverte": [{ "risque": string, "impact": "+X€ à +Y€", "probabilite": "faible|moyenne|haute", "action": string }],
  "conseilsTechniques": [string, string],
  "fiabiliteEstimation": {
    "indice": 0.0-1.0,
    "niveauRisque": "STABLE"|"INCERTAIN"|"RISQUÉ",
    "facteursLimitants": [string]
  }
}

3. LANGUE : Tous les champs texte doivent être en français. Aucun anglais.
`.trim();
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
					classification.standing,
				);

	const basePrompt = `
### RÔLE
Estimateur Senior en Construction & Consultant Technique.

### DIRECTIVES TECHNIQUES
${workTypeInstructions}

${buildProjectContext(classification)}
${buildVisualContext(visualAnalysis)}
${buildLocationBlock(regionInfo.region, postalCode)}
${buildCalculationRules(regionInfo.region, classification.intent)}

### MISSION
Générer une simulation de devis réaliste.
- Gamme cible : ${classification.standing}
- Localisation : ${regionInfo.region}
- Précision : Élevée (calculs vérifiables).
- Langue : Français uniquement.
`.trim();

	return (
		basePrompt +
		"\n" +
		buildBuildingPrompt(regionInfo.region, regionInfo.coefficientTarif)
	);
}
