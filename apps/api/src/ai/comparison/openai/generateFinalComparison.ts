import type { AIContext, ProjectCategory } from "@deviscope/shared";
import type OpenAI from "openai";
import type {
	ComparisonPreGeneratedData,
	ComparisonTableRow,
	PreparedQuoteData,
} from "../helpers/prepareComparisonData";

function buildComparisonPrompt(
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

export async function generateFinalComparison({
	openai,
	preparedQuotes,
	tableauComparatif,
	preGeneratedData,
	context,
}: {
	openai: OpenAI;
	preparedQuotes: PreparedQuoteData[];
	tableauComparatif: ComparisonTableRow[];
	preGeneratedData: ComparisonPreGeneratedData;
	context: AIContext;
}) {
	const { category } = context;

	const systemPrompt = buildComparisonPrompt(
		category,
		preparedQuotes,
		tableauComparatif,
	);

	const userPrompt = `Données préliminaires:
${JSON.stringify(preGeneratedData, null, 2)}

Enrichis UNIQUEMENT:
1. syntheseExecutive: plus détaillée et professionnelle
2. classementFinal[].justification: pourquoi ce classement (prix, qualité, conformité)
3. recommandationFinale.raisons: 3-4 raisons solides
4. recommandationFinale.conditions: conditions à vérifier avant signature
5. prochainesEtapes: actions concrètes et actionnables

NE PAS modifier: rangs, notes, alertesCritiques.
Retourner le JSON complet.`;

	const fullPromptCapture = { system: systemPrompt, user: userPrompt };

	const response = await openai.chat.completions.create({
		model: "gpt-4o-mini",
		messages: [
			{ role: "system", content: systemPrompt },
			{ role: "user", content: userPrompt },
		],
		response_format: { type: "json_object" },
		temperature: 0.3,
		max_tokens: 4000,
	});

	const rawContent = response.choices[0]?.message?.content;
	if (!rawContent) {
		throw new Error("Pas de réponse IA pour la comparaison");
	}

	const result = JSON.parse(rawContent);

	return { result, fullPromptCapture };
}
