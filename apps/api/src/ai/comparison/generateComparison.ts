import type { AIContext, AIMessage } from "@deviscope/shared";
import type OpenAI from "openai";
import { normalizeComparisonResult } from "../formatters/normalizeComparisonResult";
import { buildComparisonPrompt } from "../prompts/buildComparisonPrompt";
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
	const { category, simulation, quotes } = context;

	if (!quotes || quotes.length === 0) {
		throw new Error("Au moins un devis est requis pour la comparaison");
	}

	// 1. Pré-génère TOUT (classement, analyse, alertes, synthèse)
	const preGeneratedData = preGenerateComparisonData(quotes, simulation);

	// 2. Prépare les quotes pour le tableau
	const preparedQuotes = prepareQuotesForComparison(quotes);
	const tableauComparatif = buildComparisonTable(preparedQuotes);

	// 3. Construit le prompt avec les données préparées
	const prompt = buildComparisonPrompt(
		category,
		simulation || null,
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
			content: `Voici les données préliminaires de comparaison:

${JSON.stringify(preGeneratedData, null, 2)}

Améliore et enrichis UNIQUEMENT les champs suivants:
1. syntheseExecutive: Rends plus détaillée et professionnelle
2. classement_final[].justification: Explique POURQUOI ce classement (prix, qualité, conformité)
3. recommandation_finale.raisons: Donne 3-4 raisons solides (pas juste "meilleur prix")
4. recommandation_finale.conditions: Quelles conditions vérifier avant signature
5. prochaines_etapes: Rends plus actionnable

NE CHANGE PAS les rangs, notes, ou alertesCritiques.
Retourne le JSON complet avec toutes les données.`,
		},
	];

	const response = await openai.chat.completions.create({
		model: "gpt-4o",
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

	// 4. Fusionne: données pré-générées + enrichissement IA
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
			raisons: ["Meilleur prix"],
			conditions: [],
			alternatives: "",
		},
		nextSteps: parsedResult.nextSteps || [
			"Contacter l'entreprise recommandée sous 48h",
			"Vérifier les assurances et garanties",
			"Prévoir une visite technique",
		],
		tableauComparatif, // Pré-généré, pas d'enrichissement IA
	};

	return {
		data: normalizeComparisonResult(finalData),
		metadata: {
			model: "gpt-4o",
			tokens: response.usage?.total_tokens || 0,
			prompt_tokens: response.usage?.prompt_tokens || 0,
			completion_tokens: response.usage?.completion_tokens || 0,
			has_simulation: !!simulation,
			quotes_count: quotes.length,
		},
		rawAnalysis: rawContent,
	};
}
