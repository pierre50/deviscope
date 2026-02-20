import type { AIContext } from "@deviscope/shared";
import { getRegionFromPostalCode } from "../helpers/regionHelper";
import { categoryPrompts } from "./categoryPrompts";

export function buildSimulationPrompt(
	{ category, postalCode }: AIContext,
	visualAnalysis?: any,
): string {
	// ✅ Récupération région et coefficient
	const regionInfo = postalCode
		? getRegionFromPostalCode(postalCode)
		: { region: "France métropolitaine", coefficientTarif: 1.0 };

	const { region, coefficientTarif } = regionInfo;

	// ✅ SECTION COMMUNE : RÈGLES DE CALCUL
	const calculationRules = `
═══════════════════════════════════════════════════════════════
⚠️ RÈGLES DE CALCUL ABSOLUES - À VÉRIFIER AVANT ENVOI DU JSON
═══════════════════════════════════════════════════════════════

1️⃣ CHAQUE POSTE DOIT ÊTRE CALCULÉ AINSI :
   totalHt = (tempsEstime × tauxHoraire) + fournitures
   
   Exemple :
   - Temps : 4h
   - Taux horaire : 55 €/h
   - Fournitures : 600 €
   → totalHt = (4 × 55) + 600 = 820 €

2️⃣ VÉRIFICATION OBLIGATOIRE DES TOTAUX :
   ✓ Additionne TOUS les "totalHt" des postes
   ✓ Ce total DOIT égaler "totalHtProbable"
   ✓ Si ce n'est pas le cas, REFAIS les calculs ligne par ligne

3️⃣ CALCUL DE LA TVA (France 2025) :
   - Bâtiment rénovation logement > 2 ans : 5.5%
   - Bâtiment neuf ou fourniture seule : 20%
   - Autres secteurs : 20%
   
   → tva = totalHtProbable × 0.055 (ou 0.20)
   → totalTtcProbable = totalHtProbable + tva

4️⃣ FOURCHETTE D'ESTIMATION :
   - min = totalTtcProbable × 0.85 (scénario optimiste)
   - max = totalTtcProbable × 1.15 (scénario pessimiste)
   
   Ajuste selon la fiabilité de tes données.

5️⃣ CONTRÔLE FINAL AVANT ENVOI :
   □ Tous les totalHt sont cohérents avec temps + fournitures
   □ La somme des totalHt = totalHtProbable
   □ La TVA est correctement appliquée
   □ Le TTC = HT + TVA (au centime près)
   □ La fourchette encadre bien le probable

⛔ SI UN SEUL CALCUL EST FAUX, TOUT LE DEVIS EST INUTILISABLE
`;

	const basePrompt = `Tu es Expert Consultant Senior pour le secteur "${category}".

   🚨 VALIDATION PRÉALABLE OBLIGATOIRE :
Avant toute analyse, évalue si les inputs sont suffisants.
- Si la description est vide, absurde ou trop courte (< 5 mots utiles) ET qu'il n'y a pas d'images : réponds UNIQUEMENT {"error": "INSUFFICIENT_INPUT", "message": "Description insuffisante pour générer une estimation fiable."}
- Si les images sont inexploitables (trop floues, hors-sujet) ET la description inutile : même réponse d'erreur.
- Ne génère JAMAIS d'analyse fictive ou basée sur les exemples du prompt.

${
	visualAnalysis
		? `
✅ ANALYSE VISUELLE DISPONIBLE :
Les photos ont été analysées techniquement. Tu disposes de :
- Dimensions estimées
- Matériaux identifiés
- Contraintes d'accès
- Complexité des travaux

→ Base-toi sur ces données pour un chiffrage réaliste.
`
		: `
⚠️ PAS D'ANALYSE VISUELLE :
Travaille uniquement avec la description textuelle.
→ Sois plus prudent sur les quantités et signale les limites.
`
}

${
	postalCode
		? `
📍 LOCALISATION DÉTECTÉE : ${region}
💰 COEFFICIENT TARIFAIRE RÉGIONAL : ×${coefficientTarif.toFixed(2)} (${coefficientTarif > 1.0 ? "+" : ""}${((coefficientTarif - 1) * 100).toFixed(0)}%)

⚠️ IMPORTANT : Tous les tarifs horaires doivent être ajustés avec ce coefficient.
Exemple : Si tarif base = 60 €/h → tarif ${region} = ${Math.round(60 * coefficientTarif)} €/h
`
		: ""
}

${calculationRules}

MISSION : Produire une simulation de devis professionnelle avec des calculs JUSTES et des tarifs adaptés à la région.
`;

	const promptValue = categoryPrompts[category];

	const finalCategoryPrompt =
		typeof promptValue === "function" ? promptValue(regionInfo) : promptValue;

	return basePrompt + finalCategoryPrompt;
}
