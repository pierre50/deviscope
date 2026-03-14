import type { AIContext } from "@deviscope/shared";
import type OpenAI from "openai";
import {
	getRepairTypeInstructions,
	getWorkTypeInstructions,
} from "../../helpers/getWorkTypes";
import { resolveRegion } from "../../helpers/regionHelper";
import type {
	AnalyzeProjectResult,
	ProjectClassification,
} from "./analyzeProjectContext";

// ─────────────────────────────────────────────
// STRUCTURE JSON FIXE
// ─────────────────────────────────────────────

const genericStructure = `"entete":{ "titre":string(max 5 mots), "localisationStylisee":string, "syntheseProjet":string }`;
const metreEstimeStructure = `"metreEstime":{ "items":[{ "label":string, "valeur":string, "precision":string|null, "description":string }] }`;

// ─────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────

function formatAnalysisToText(analysis: AnalyzeProjectResult): string {
	const {
		classification: c,
		technicalObservations: t,
		notVisibleButCritical: nvc,
	} = analysis;

	if (!c || !t) return "AUCUNE DONNÉE TECHNIQUE DISPONIBLE.";

	const fmtList = (list: string[] | undefined) =>
		list && list.length > 0 ? list.join(", ") : "Non renseigné";

	const dims = t.dimensionsEstimated || {};
	const dimStr = Object.entries(dims)
		.filter(([_, val]) => val && val !== "")
		.map(([key, val]) => `${key}: ${val}`)
		.join(" | ");

	return `
### 1. CLASSIFICATION
- Intention : ${c.intent}
- Gamme : ${c.standing}
- Urgence : ${c.isEmergency ? "OUI (+20% main d'œuvre)" : "Non"}
- Taille : ${c.estimatedSize}
- Corps de métier : ${c.activeWorkTypes?.map((w) => `${w.workType} (${w.pourcentage}%)`).join(", ") || "N/A"}
- Confiance globale : ${c.confidence || 0}

### 2. DONNÉES TECHNIQUES
- Dimensions : ${dimStr || "Non mesurées"}
- Matériaux : ${fmtList(t.materials)}
- État actuel : ${t.currentState || "Inconnu"}
- Défauts visibles : ${fmtList(t.defectsVisible)}
- Contraintes d'accès : ${fmtList(t.accessConstraints)}
- Complexité : ${t.workComplexity}

### 3. RISQUES ET DÉLAIS
- Risques cachés : ${fmtList(nvc)}
- Durée estimée : ${analysis.estimatedWorkDuration || "À définir"}
- Score de confiance visuelle : ${analysis.confidenceVisual || 0}/100
`.trim();
}

function cleanProjectAnalysis(obj: unknown): unknown {
	if (Array.isArray(obj)) {
		const cleanedArray = obj
			.map(cleanProjectAnalysis)
			.filter(
				(v) =>
					v !== undefined &&
					v !== null &&
					v !== "" &&
					(Array.isArray(v) ? v.length > 0 : true),
			);
		return cleanedArray.length > 0 ? cleanedArray : undefined;
	}

	if (typeof obj === "object" && obj !== null) {
		const cleanedObj: Record<string, unknown> = {};
		Object.entries(obj as Record<string, unknown>).forEach(([key, value]) => {
			const cleanedValue = cleanProjectAnalysis(value);
			if (
				cleanedValue !== undefined &&
				cleanedValue !== null &&
				cleanedValue !== "" &&
				(typeof cleanedValue === "object"
					? Object.keys(cleanedValue).length > 0
					: true)
			) {
				cleanedObj[key] = cleanedValue;
			}
		});
		return Object.keys(cleanedObj).length > 0 ? cleanedObj : undefined;
	}

	return obj === "" ? undefined : obj;
}

function extractSurface(
	visualAnalysis?: AnalyzeProjectResult,
): number | undefined {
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

function buildVisualContext(visualAnalysis?: AnalyzeProjectResult) {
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
  "expertiseVisuelle": "Analyse technique concise (max 20 mots)",
  ${metreEstimeStructure},
  "chiffrage": {
    "detailsGeneraux": [
      {
        "item": "Désignation",
        "quantite": "Valeur + Unité",
        "tempsEstime": number,
        "tauxHoraire": number,
        "fournitures": number,
        "remarque": "Détails techniques / normes",
        "gamme": "bas" | "moyen" | "haut"
      }
    ]
  },
  "scenariosDecouverte": [{ "risque": string, "impact": "+X€ à +Y€", "probabilite": "faible|moyenne|haute", "action": string }],
  "conseilsTechniques": [string, string],
  "fiabiliteEstimation": {
    "niveauRisque": "STABLE" | "INCERTAIN" | "RISQUÉ",
    "facteursLimitants": [string]
  }
}
`.trim();
}

// ─────────────────────────────────────────────
// BUILDER PRINCIPAL
// ─────────────────────────────────────────────

function buildSystemPrompt(
	{ postalCode }: AIContext,
	classification: ProjectClassification,
	visualAnalysis?: AnalyzeProjectResult,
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
`.trim();

	return (
		basePrompt +
		"\n" +
		buildBuildingPrompt(regionInfo.region, regionInfo.coefficientTarif)
	);
}

export async function buildSimulationPrompt(
	context: AIContext,
	classification: ProjectClassification,
	visualAnalysis: AnalyzeProjectResult,
	textFromFiles: string,
	openai: OpenAI,
): Promise<{
	result: Record<string, unknown>;
	fullPromptCapture: { system: string; user: string };
}> {
	const userDescription = context.history;
	const cleanedAnalysis = cleanProjectAnalysis(visualAnalysis);

	const systemPrompt = buildSystemPrompt(
		context,
		classification,
		visualAnalysis,
	);

	const userPrompt = `
### DONNÉES TECHNIQUES
${formatAnalysisToText(cleanedAnalysis as AnalyzeProjectResult)}

${textFromFiles ? `### DOCUMENTS\n${textFromFiles}` : ""}

### DEMANDE UTILISATEUR
${userDescription || "Aucune description fournie."}

### MISSION : ESTIMATEUR SENIOR
1. DÉCOMPOSITION TECHNIQUE : Fournir "tempsEstime", "tauxHoraire", "fournitures" pour CHAQUE ligne.
2. EXPERTISE :
   - "expertiseVisuelle" : 2 phrases techniques maximum.
   - "scenariosDecouverte" : 3 risques (15 mots maximum chacun).
   - "conseilsTechniques" : 3 conseils spécifiques.
3. CONTRAINTES : Aucun champ vide. Respecter le format JSON strict.
`.trim();

	const fullPromptCapture = { system: systemPrompt, user: userPrompt };

	const response = await openai.chat.completions.create({
		model: classification.intent === "REPARATION" ? "gpt-4o-mini" : "gpt-4o",
		messages: [
			{ role: "system", content: systemPrompt },
			{ role: "user", content: userPrompt },
		],
		response_format: { type: "json_object" },
		temperature: 0.25,
		max_tokens: classification.intent === "REPARATION" ? 1500 : 3000,
	});

	const content = response.choices[0]?.message?.content;
	if (!content) throw new Error("Réponse vide de l'IA");

	const result = JSON.parse(content);

	if (
		!result.entete ||
		!result.chiffrage ||
		!result.chiffrage.detailsGeneraux
	) {
		throw new Error("Structure JSON incomplète");
	}

	return { result, fullPromptCapture };
}
