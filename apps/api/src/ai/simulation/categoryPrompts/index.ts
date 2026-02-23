import type { ProjectCategory } from "@deviscope/shared";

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

const formatTarif = (tarif: number, coef: number) => Math.round(tarif * coef);

type PromptGenerator = (params: {
	region: string;
	coefficientTarif: number;
}) => string;

export const categoryPrompts: Record<
	ProjectCategory,
	undefined | PromptGenerator
> = {
	building: ({ region, coefficientTarif }) => `
🏗️ EXPERTISE BÂTIMENT (${region}) :

1. MISSION MÉTREUR (ZÉRO CALCUL) :
   - Estime uniquement : "tempsEstime" (heures), "tauxHoraire" (en €) et "fournitures" (en € HT).
   - ⚠️ IMPORTANT : Mets TOUS les totaux ("totalHt", "tva", "totalTtcProbable", "min", "max") à 0. Ton code s'en chargera.

2. STRUCTURE DES SCÉNARIOS & CONSEILS (OBLIGATOIRE) :
   - "scenariosDecouverte": Liste les risques cachés (ex: humidité, support dégradé).
   - "conseilsTechniques": Donne des préconisations DTU et bonnes pratiques.
   - "fiabiliteDevis": Détaille l'indice et les recommandations de visite.

FORMAT JSON :
{
  ${genericStructure},
  "expertiseVisuelle": "Analyse technique des supports et accès...",
  ${metreEstimeStructure},
  "chiffrage": {
    "detailsGeneraux": [
       {
         "item": "Désignation (ex: Dépose carrelage)",
         "quantite": "Qté + Unité",
         "tempsEstime": 8,
         "tauxHoraire": ${formatTarif(60, coefficientTarif)},
         "fournitures": 0,
         "totalHt": 0,
         "remarque": "Détails techniques"
       }
    ],
    "totalHtProbable": 0, "tva": 0, "totalTtcProbable": 0,
    "fourchetteEstimation": { "min": 0, "max": 0, "remarque": "Sera calculé par le système" }
  },
  "scenariosDecouverte": [
    {
      "risque": "Ex: Chape dégradée sous carrelage",
      "impact": "Ex: +300 € à +600 €",
      "probabilite": "moyenne (30-40%)",
      "action": "Diagnostic après dépose"
    }
  ],
  "conseilsTechniques": [
    "Respecter les temps de séchage (ex: 24h avant joints)",
    "Vérifier la conformité DTU...",
    "Conseil sur le choix des matériaux..."
  ],
  "fiabiliteDevis": {
    "niveauRisque": "INCERTAIN",
    "facteursLimitants": ["Pas de visite sur place", "Supports non visibles"],
    "recommandations": ["Visite technique conseillée", "Prévoir enveloppe 10% pour aléas"]
  }
}
`,

	auto: undefined,

	garden: undefined,

	it: undefined,
};
