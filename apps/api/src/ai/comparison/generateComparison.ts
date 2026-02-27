import type { AIContext, AIMessage } from "@deviscope/shared";
import type OpenAI from "openai";
import { normalizeComparisonResult } from "../formatters/normalizeComparisonResult";
import { buildComparisonPrompt } from "./buildComparisonPrompt";
import {
	buildComparisonTable,
	preGenerateComparisonData,
	prepareQuotesForComparison,
} from "./prepareComparisonData";

export async function generateComparison(
	context: AIContext,
	apis: { openai: OpenAI },
): Promise<{
	data: any;
	metadata: any;
	rawAnalysis: string;
}> {
	const { openai } = apis;
	const { category, quotes } = context;

	if (!quotes || quotes.length === 0) {
		throw new Error("Au moins un devis est requis pour la comparaison");
	}

	// 1. Pré-génère TOUT côté code (classement, analyse, alertes, synthèse)
	const preGeneratedData = preGenerateComparisonData(quotes);

	// 2. Prépare les données pour le prompt
	const preparedQuotes = prepareQuotesForComparison(quotes);
	const tableauComparatif = buildComparisonTable(preparedQuotes);

	// 3. Prompt système compact
	const prompt = buildComparisonPrompt(
		category,
		preparedQuotes,
		tableauComparatif,
	);

	const messages: AIMessage[] = [
		{
			role: "system",
			content: prompt,
		},
		{
			role: "user",
			content: `Données préliminaires:
${JSON.stringify(preGeneratedData, null, 2)}

Enrichis UNIQUEMENT:
1. syntheseExecutive: plus détaillée et professionnelle
2. classementFinal[].justification: pourquoi ce classement (prix, qualité, conformité)
3. recommandationFinale.raisons: 3-4 raisons solides
4. recommandationFinale.conditions: conditions à vérifier avant signature
5. prochainesEtapes: actions concrètes et actionnables

NE PAS modifier: rangs, notes, alertesCritiques.
Retourner le JSON complet.`,
		},
	];

	const response = await openai.chat.completions.create({
		model: "gpt-4o-mini",
		messages: messages as AIMessage[],
		response_format: { type: "json_object" },
		temperature: 0.3,
		max_tokens: 4000,
	});

	const rawContent = response.choices[0]?.message?.content;
	if (!rawContent) {
		throw new Error("Pas de réponse IA pour la comparaison");
	}

	const parsedResult = JSON.parse(rawContent);

	const nextStepsFromGpt =
		parsedResult.prochainesEtapes ||
		parsedResult.nextSteps ||
		parsedResult.next_steps ||
		null;

	const finalData = {
		syntheseExecutive:
			parsedResult.syntheseExecutive || preGeneratedData.syntheseExecutive,
		classementFinal:
			parsedResult.classementFinal || preGeneratedData.classementFinal,
		analyseParDevis:
			parsedResult.analyseParDevis || preGeneratedData.analyseParDevis,
		alertesCritiques:
			parsedResult.alertesCritiques || preGeneratedData.alertesCritiques,
		recommandationFinale: parsedResult.recommandationFinale || {
			devisRecommande: preGeneratedData.classementFinal[0]?.devis || "",
			raisons: ["Meilleur score global"],
			conditions: [],
			alternatives: "",
		},
		// Fix : on utilise la réponse GPT si présente, sinon fallback
		prochainesEtapes: nextStepsFromGpt || [
			"Contacter l'entreprise recommandée sous 48h",
			"Vérifier les assurances et garanties",
			"Prévoir une visite technique avant signature",
		],
		tableauComparatif,
	};

	return {
		data: normalizeComparisonResult(finalData),
		metadata: {
			model: "gpt-4o-mini",
			tokens: response.usage?.total_tokens || 0,
			prompt_tokens: response.usage?.prompt_tokens || 0,
			completion_tokens: response.usage?.completion_tokens || 0,
			quotes_count: quotes.length,
		},
		rawAnalysis: rawContent,
	};
}
