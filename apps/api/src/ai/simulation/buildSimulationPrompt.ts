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

const genericStructure = `"entete":{ "titre":string(max 5 words), "titreMetier":string, "localisationStylisee":string, "syntheseProjet":string }`;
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

/**
 * Bloc contextuel projet : informe GPT du standing, taille et urgence
 * pour qu'il cible les bonnes fourchettes de prix dès la décomposition
 */
function buildProjectContext(classification: ProjectClassification): string {
	const { standing, estimatedSize, intent, isEmergency } = classification;

	return `
### PROJECT CONTEXT
- Intent: ${intent} | Size: ${estimatedSize} | Standing: ${standing}
${isEmergency ? "- EMERGENCY: Yes (+25% labor, specific 'Urgent Call-out' line). Keep materials at market price." : ""}

### STANDING RULES
- LUXE: High-end prices. +30% prep time. High-quality materials only. Gamme: "haut".
- STANDARD: Mid-range prices. Gamme: "moyen".
- BAS: Budget prices. Gamme: "bas".

${intent === "REPARATION" ? "- REPAIR MODE: Min 1, Max 3 lines. Budget target < 1500€." : ""}
${estimatedSize === "GROS" ? "- MAJOR PROJECT: Include coordination (OPC) and waste containers (benne)." : ""}
`.trim();
}

function buildCalculationRules(
	region: string,
	intent: "REPARATION" | "PROJET",
) {
	if (intent === "REPARATION")
		return `
### REPAIR RULES (DÉPANNAGE)
1. STRUCTURE: 
   - Line 1: "Forfait Déplacement et Prise en charge" (Fixed 45€-95€ HT).
   - Lines 2-3: Technical labor + Materials.
2. SUPPLIES: 
   - Consumables (joints, siphons): < 50€ HT.
   - Equipment: Market price. If >100€, name the specific equipment.
3. EMERGENCY LOGIC: 
   - NO impact on material prices. 
   - Impact ONLY on "Forfait Déplacement" and "tauxHoraire" (+25%).
`;

	return `
### QUANTIFICATION RULES (ESTIMATOR MODE)
1. METHOD:
   - "tempsEstime": Real labor hours (integer).
   - "tauxHoraire": Adjusted for ${region} (integer).
   - "fournitures": Material cost HT (integer, NEVER 0 if required).

2. LOGISTICS:
   - "Installation et protection de chantier": 8-16h min if inhabited.
   - "Évacuation et mise en décharge": Mandatory for demo/removal.
   - Small supplies: Include in each line's "fournitures" (min 5% of labor).

3. ACCESS & SITE:
   - No lift / Hard access: +20% "tempsEstime" overall.
   - Hard parking (Paris/City): Increase "Installation de chantier" budget.

4. ANCIENT / HAUSSMANN BUILDINGS:
   - Moldings/Staff/Plaster: +30% prep & protection time.
   - Wall trenching (brick/plaster): +40-80€/ml vs drywall.
   - High ceilings (>2.7m): +15% labor for painting/plastering.

5. LINE-BY-LINE STANDING (OBLIGATORY):
   - "haut": Noble materials (Solid parquet, artisan tiles, premium taps, custom joinery).
   - "moyen": Standard quality/price ratio.
   - "bas": Entry-level/Budget.
   * NOTE: Logistics are always "moyen". LUXE indicators: Haussmann, Point de Hongrie, Geberit, Stone, High ceilings.
`;
}

function buildVisualContext(visualAnalysis?: any) {
	if (!visualAnalysis) {
		return `
### NO VISUAL DATA
- Work from user text description only.
- Increase safety margins and price ranges.
`;
	}

	return `
### VISUAL ANALYSIS ACTIVE
- Use estimated dimensions, identified materials, and access constraints from the Technical Analysis provided in the User Message for high precision.
`;
}

function buildLocationBlock(region: string, postalCode?: string) {
	if (!postalCode) return "";
	return `
### LOCATION: ${region}
- All hourly rates must be adjusted for this specific area.
`;
}

function buildBuildingPrompt(region: string, coefficient: number) {
	return `
### EXPERT ESTIMATOR MISSION (${region})
Coefficient: x${coefficient.toFixed(2)} (Already applied to rates).

1. BREAKDOWN RULES:
- "tempsEstime": Integer (hours).
- "tauxHoraire": Integer (regional rate).
- "fournitures": Integer (materials cost, NEVER 0).
- "gamme": "bas" | "moyen" | "haut".

2. EXPECTED JSON STRUCTURE:
{
  ${genericStructure},
  "expertiseVisuelle": "Concise tech analysis (max 20 words)",
  ${metreEstimeStructure},
  "chiffrage": {
    "detailsGeneraux": [
      {
        "item": "Désignation en français",
        "quantite": "Value + Unit",
        "tempsEstime": number,
        "tauxHoraire": number,
        "fournitures": number,
        "remarque": "Tech details/norms",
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
`.trim();
}
// ─────────────────────────────────────────────
// BUILDER PRINCIPAL OPTIMISÉ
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

	// Prompt ultra-compact : On définit le rôle et on injecte les blocs
	const basePrompt = `
### ROLE
Senior Construction Estimator & Technical Consultant.

### TECHNICAL GUIDELINES
${workTypeInstructions}

${buildProjectContext(classification)}
${buildVisualContext(visualAnalysis)}
${buildLocationBlock(regionInfo.region, postalCode)}
${buildCalculationRules(regionInfo.region, classification.intent)}

### MISSION
Generate a realistic quote simulation. 
- Target Standing: ${classification.standing}
- Location: ${regionInfo.region}
- Accuracy: High (Verifiable calculations).
`.trim();

	return (
		basePrompt +
		"\n" +
		buildBuildingPrompt(regionInfo.region, regionInfo.coefficientTarif)
	);
}
