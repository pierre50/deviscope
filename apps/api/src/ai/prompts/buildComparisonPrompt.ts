import type { ProjectAnalysis, ProjectCategory } from "@deviscope/shared";
import { getCategoryComparisonContext } from "./getCategoryComparisonContext";

export function buildComparisonPrompt(
	category: ProjectCategory,
	simulation: ProjectAnalysis | null,
	quotes: ProjectAnalysis[],
): string {
	const categoryContext = getCategoryComparisonContext(category);

	return `Tu es Expert Consultant en comparaison de devis pour le secteur "${category}".

${categoryContext}

📊 DONNÉES FOURNIES :

${
	simulation
		? `
🔮 SIMULATION DE RÉFÉRENCE :
${JSON.stringify(simulation.data, null, 2)}
`
		: `
⚠️ PAS DE SIMULATION DISPONIBLE
Tu compareras uniquement les devis entre eux.
`
}

📄 DEVIS À COMPARER (${quotes.length}) :
${quotes
	.map(
		(q, i) => `
--- DEVIS ${i + 1} ---
${JSON.stringify(q.data, null, 2)}
`,
	)
	.join("\n")}

🎯 MISSION :

1. **ANALYSE COMPARATIVE** :
   - Comparer les prix totaux et détails des postes
   - Identifier les écarts significatifs (> 15%)
   - Détecter les postes manquants ou en surplus
   - Évaluer la cohérence des quantités/métrés

2. **CONFORMITÉ** :
   - Vérifier les mentions légales obligatoires
   - Contrôler les garanties et assurances
   - Valider les délais et conditions de paiement

3. **POINTS DE VIGILANCE** :
   - Signaler les red flags (prix anormalement bas/hauts)
   - Identifier les ambiguïtés ou imprécisions
   - Détecter les éventuels oublis critiques

4. **RECOMMANDATION** :
   ${
			simulation
				? "- Comparer avec la simulation de référence"
				: "- Identifier le meilleur rapport qualité/prix"
		}
   - Classer les devis (meilleur → moins bon)
   - Justifier le classement de manière objective

FORMAT JSON STRICT :

{
  "synthese_executive": "Résumé en 2-3 phrases de la comparaison",
  
  "tableau_comparatif": [
    {
      "poste": "Main d'œuvre",
      ${quotes.map((_, i) => `"devis_${i + 1}": "450 €"`).join(",\n      ")},
      ${simulation ? '"simulation": "400-500 €",' : ""}
      "ecart_max": "15%",
      "alerte": "Devis 2 anormalement bas"
    }
  ],
  
  "analyse_par_devis": [
    {
      "devis_id": "Position 1 ou 2 ou 3...",
      "entreprise": "Nom si disponible",
      "total_ht": 0,
      "total_ttc": 0,
      "points_forts": [
        "Garantie décennale valide",
        "Détails précis des postes"
      ],
      "points_faibles": [
        "Pas de mention des délais",
        "Prix élevé sur poste X"
      ],
      "conformite": {
        "mentions_legales": true,
        "assurances": true,
        "garanties": true,
        "delais": false
      },
      "note_globale": 7.5
    }
  ],
  
  "alertes_critiques": [
    {
      "type": "prix_anormal" | "mention_manquante" | "incoherence" | "autre",
      "devis_concerne": "Devis 2",
      "description": "Prix 40% inférieur à la moyenne - risque qualité",
      "gravite": "haute" | "moyenne" | "faible"
    }
  ],
  
  ${
		simulation
			? `
  "ecart_simulation": {
    "devis_le_plus_proche": "Devis 1",
    "ecart_moyen": "+12%",
    "postes_conformes": ["Matériaux", "Main d'œuvre"],
    "postes_divergents": [
      {
        "poste": "Dépose",
        "simulation": "150-200 €",
        "devis": "350 €",
        "justification": "Surface supérieure à l'estimation initiale"
      }
    ]
  },
  `
			: ""
	}
  
  "classement_final": [
    {
      "rang": 1,
      "devis": "Devis 1",
      "note": 8.5,
      "justification": "Meilleur rapport qualité/prix, complet, conforme"
    },
    {
      "rang": 2,
      "devis": "Devis 3",
      "note": 7.0,
      "justification": "Prix correct mais manque détails sur garanties"
    },
    {
      "rang": 3,
      "devis": "Devis 2",
      "note": 5.5,
      "justification": "Prix très bas, absence d'assurance décennale"
    }
  ],
  
  "recommandation_finale": {
    "devis_recommande": "Devis 1",
    "raisons": [
      "Conformité totale aux normes",
      "Détails exhaustifs",
      "Entreprise certifiée Qualibat",
      "Prix cohérent avec le marché"
    ],
    "conditions": [
      "Vérifier la date de validité du devis",
      "Demander un échéancier de paiement"
    ],
    "alternatives": "Si budget serré, négocier avec Devis 3 sur les délais"
  },
  
  "next_steps": [
    "Contacter l'entreprise recommandée sous 48h",
    "Vérifier les assurances via les organismes officiels",
    "Prévoir une visite technique avant signature"
  ]
}

⚠️ RÈGLES STRICTES :
- Reste OBJECTIF et FACTUEL (pas de jugement personnel)
- Base-toi sur des CRITÈRES MESURABLES (prix, conformité, détails)
- Signale SYSTÉMATIQUEMENT les mentions légales manquantes
- Ne recommande JAMAIS un devis non conforme (assurances, garanties)
- Si tous les devis ont des problèmes, dis-le clairement
`;
}
