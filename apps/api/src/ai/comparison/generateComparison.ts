import type { AIContext, AIMessage } from "@deviscope/shared";
import type OpenAI from "openai";
import { buildComparisonPrompt } from "../prompts/buildComparisonPrompt";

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

	const messages: AIMessage[] = [
		{
			role: "system",
			content: buildComparisonPrompt(
				category,
				simulation || null,
				quotes || [],
			),
		},
		{
			role: "user",
			content: "Génère maintenant la comparaison détaillée.",
		},
	];

	const response = await openai.chat.completions.create({
		model: "gpt-4o",
		messages: messages as AIMessage[],
		response_format: { type: "json_object" },
		temperature: 0.3,
	});

	const rawContent = response.choices[0]?.message?.content;
	if (!rawContent) {
		throw new Error("Pas de réponse IA pour la comparaison");
	}

	const parsedResult = JSON.parse(rawContent);

	return {
		data: parsedResult,
		metadata: {
			model: "gpt-4o",
			tokens: response.usage?.total_tokens || 0,
			prompt_tokens: response.usage?.prompt_tokens || 0,
			completion_tokens: response.usage?.completion_tokens || 0,
			has_simulation: !!simulation,
			quotes_count: (quotes || []).length,
		},
		rawAnalysis: rawContent,
	};
}
