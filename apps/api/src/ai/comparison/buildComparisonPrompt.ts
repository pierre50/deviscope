import type { ProjectCategory } from "@deviscope/shared";
import type {
	ComparisonTableRow,
	PreparedQuoteData,
} from "./prepareComparisonData";

export function buildComparisonPrompt(
	category: ProjectCategory,
	preparedQuotes: PreparedQuoteData[],
	tableauComparatif: ComparisonTableRow[],
): string {
	const entreprises = preparedQuotes
		.map(
			(q, i) =>
				`${i + 1}. ${q.entreprise} | HT:${q.totalHt.toFixed(0)}€ TTC:${q.totalTtc.toFixed(0)}€ | ${q.postes.length} postes`,
		)
		.join("\n");

	const postes = preparedQuotes
		.map(
			(q, i) =>
				`[${i + 1}] ${q.entreprise}\n` +
				q.postes
					.map((p) => `  ${p.label}: ${p.totalHt.toFixed(0)}€HT`)
					.join("\n") +
				`\n  TOTAL: ${q.totalHt.toFixed(0)}€HT / ${q.totalTtc.toFixed(0)}€TTC`,
		)
		.join("\n\n");

	return `Expert comparaison devis "${category}".

CRITERES OBLIGATOIRES:
- Assurance décennale, SIRET/RCS/TVA, délai rétractation 14j, garantie parfait achèvement 1an
- RGE si travaux éligibles aides énergétiques
- Santé légale BODACC (CRITICAL = élimination)

ENTREPRISES:
${entreprises}

TABLEAU:
${JSON.stringify(tableauComparatif)}

POSTES:
${postes}

MISSION:
1. Comparer prix et postes, identifier écarts >15%, quantifier en € et %
2. Détecter anomalies (prix suspects, postes manquants, ambiguïtés)
3. Vérifier conformité légale et garanties
4. Scorer 0-10 et classer — NE PAS changer rangs/notes des données préliminaires fournies

REGLES:
- Français uniquement
- Objectif et factuel, uniquement sur données fournies
- Ne jamais recommander un devis CRITICAL ou non conforme
- Noms d'entreprises exacts
- Pas d'hypothèses non sourcées

JSON STRICT:
{
  "syntheseExecutive": string,
  "analyseParDevis": [{
    "rang": number,
    "entreprise": string,
    "totalHt": number,
    "totalTtc": number,
    "noteGlobale": number,
    "conformite": { "mentionsLegales": bool, "assurances": bool, "garanties": bool, "delais": bool },
    "pointsForts": string[],
    "pointsFaibles": string[],
    "justificationNote": string
  }],
  "alertesCritiques": [{
    "type": "prix_anormal"|"conformite"|"incoherence"|"manque_critique",
    "entreprise": string,
    "description": string,
    "gravite": "haute"|"moyenne"|"faible",
    "montantImpacte": string,
    "recommandation": string
  }],
  "classementFinal": [{
    "rang": number,
    "entreprise": string,
    "noteGlobale": number,
    "totalTtc": number,
    "justification": string
  }],
  "recommandationFinale": {
    "devisRecommande": string,
    "raisons": string[],
    "conditions": string[],
    "scoreGlobal": number
  },
  "prochainesEtapes": string[]
}`;
}
