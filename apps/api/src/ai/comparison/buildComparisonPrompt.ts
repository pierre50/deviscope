import type { ProjectCategory } from "@deviscope/shared";
import { getCategoryComparisonContext } from "./getCategoryComparisonContext";

export interface PreparedQuoteData {
	entreprise: string;
	totalHt: number;
	totalTtc: number;
	postes: Array<{
		label: string;
		totalHt: number;
		totalTtc: number;
	}>;
}

export interface ComparisonTableRow {
	poste: string;
	[key: string]: string | number;
	ecartMax: string;
}

export function buildComparisonPrompt(
	category: ProjectCategory,
	preparedQuotes: PreparedQuoteData[],
	tableauComparatif: ComparisonTableRow[],
): string {
	const categoryContext = getCategoryComparisonContext(category);

	return `Tu es Expert Consultant en comparaison de devis pour le secteur "${category}".

${categoryContext}

📊 DONNÉES FOURNIES :

🏢 ENTREPRISES À COMPARER :
${preparedQuotes
	.map(
		(q, i) => `
${i + 1}. **${q.entreprise}**
   - Total HT: ${q.totalHt.toFixed(2)} €
   - Total TTC: ${q.totalTtc.toFixed(2)} €
   - Nombre de postes: ${q.postes.length}
`,
	)
	.join("\n")}

📋 TABLEAU COMPARATIF SYNTHÉTIQUE :
${JSON.stringify(tableauComparatif, null, 2)}

📄 DÉTAILS COMPLETS DES POSTES PAR ENTREPRISE :
${preparedQuotes
	.map(
		(q, i) => `
--- ENTREPRISE ${i + 1}: ${q.entreprise} ---
${q.postes
	.map(
		(p) =>
			`  • ${p.label}: ${p.totalHt.toFixed(2)} € HT / ${p.totalTtc.toFixed(2)} € TTC`,
	)
	.join("\n")}
Total: ${q.totalHt.toFixed(2)} € HT / ${q.totalTtc.toFixed(2)} € TTC
`,
	)
	.join("\n")}

🎯 MISSION :

1. **ANALYSE COMPARATIVE CHIFFRÉE** :
   - Comparer les prix totaux et détails des postes
   - Identifier les écarts significatifs (> 15%)
   - Quantifier les différences en € et %
   - Évaluer la cohérence des postes

2. **DÉTECTION DES ANOMALIES** :
   - Signaler les prix anormalement bas/hauts (potentiel risque qualité)
   - Identifier les postes manquants critiques
   - Détecter les postes suspects ou ambigus
   - Analyser la complétude des devis

3. **CONFORMITÉ & LÉGALITÉ** :
   - Vérifier les mentions légales obligatoires
   - Contrôler les garanties et assurances
   - Valider les délais et conditions de paiement
   - Signaler les manques
   - ⚠️ Vérifier la santé légale (BODACC) - alerte si CRITICAL
   - Vérifier certification RGE (si applicable au secteur)


4. **SCORING & RECOMMANDATION** :
   - Identifier le meilleur rapport qualité/prix
   - Noter chaque devis (0-10)
   - Classer objectivement
   - Justifier chaque note
   - ❌ Pénaliser fortement un devis avec santé légale CRITICAL

FORMAT JSON STRICT (respecte exactement cette structure) :

{
  "syntheseExecutive": "Résumé en 2-3 phrases comparant les devis, les écarts de prix et les différences clés",
  
  "analyseParDevis": [
    {
      "rang": 1,
      "entreprise": "Nom exact de l'entreprise",
      "totalHt": 0,
      "totalTtc": 0,
      "noteGlobale": 8.5,
      "conformite": {
        "mentionsLegales": true,
        "assurances": true,
        "garanties": true,
        "delais": true
      },
      "pointsForts": [
        "Point fort 1",
        "Point fort 2"
      ],
      "pointsFaibles": [
        "Point faible 1"
      ],
      "justificationNote": "Explication détaillée de la note"
    }
  ],
  
  "alertesCritiques": [
    {
      "type": "prix_anormal" | "conformite" | "incoherence" | "manque_critique",
      "entreprise": "Nom entreprise",
      "description": "Description détaillée du problème",
      "gravite": "haute" | "moyenne" | "faible",
      "montantImpacte": "3000 €",
      "recommandation": "Action à prendre"
    }
  ],
  
  "classementFinal": [
    {
      "rang": 1,
      "entreprise": "Nom entreprise",
      "noteGlobale": 8.5,
      "totalTtc": 5802.76,
      "justification": "Raisons du classement en 1-2 phrases"
    },
    {
      "rang": 2,
      "entreprise": "Nom entreprise",
      "noteGlobale": 7.0,
      "totalTtc": 6500,
      "justification": "Raisons du classement"
    }
  ],
  
  "recommandationFinale": {
    "devisRecommande": "Nom entreprise",
    "raisons": [
      "Raison 1",
      "Raison 2",
      "Raison 3"
    ],
    "conditions": [
      "Condition 1 à vérifier",
      "Condition 2"
    ],
    "scoreGlobal": 8.5
  },
  
  "prochainesEtapes": [
    "Contacter l'entreprise recommandée sous 48h",
    "Vérifier les assurances via INSEE/organismes officiels",
    "Prévoir visite technique avant signature"
  ]
}

⚠️ RÈGLES STRICTES :
- Reste OBJECTIF et FACTUEL (critères mesurables uniquement)
- Base-toi sur les DONNÉES FOURNIES (prix, postes, conformité)
- Signale SYSTÉMATIQUEMENT les mentions légales manquantes
- ❌ Ne recommande JAMAIS un devis avec santé légale CRITICAL
- Ne recommande JAMAIS un devis non conforme (sauf si justifié en alerte)
- Quantifie tous les écarts en € et %
- Si tous les devis ont des problèmes, dis-le clairement
- Utilise les noms d'entreprises EXACTS fournis
- N'ajoute JAMAIS d'hypothèses non sourcées`;
}
