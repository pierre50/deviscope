import type { AIContext, AIMessage } from "@deviscope/shared";
import type OpenAI from "openai";
import { buildExpertSystemPrompt } from "../prompts/buildExpertPrompt";

export async function extractAndAnalyzeQuote(ctx: AIContext, openai: OpenAI) {
	if (!ctx.files?.length) {
		throw Error("Fichier requis pour une analyse de devis");
	}

	const text = ctx.files
		.filter((f) => f.type === "text")
		.map((f) => f.value)
		.join("\n\n");

	const images = ctx.files
		.filter((f) => f.type === "image_url")
		.map((f) => ({
			type: "image_url" as const,
			image_url: {
				url: `data:${f.mimeType};base64,${f.value}`,
				detail: "high" as const,
			},
		}));

	const systemPrompt = buildExpertSystemPrompt(
		ctx.category,
		ctx.simulation,
		ctx.history,
	);

	const messages: AIMessage[] = [
		{ role: "system", content: systemPrompt },
		{
			role: "user",
			content: [
				{
					type: "text",
					text: `TEXTE OCR:\n${text}\n\nRéponds uniquement en JSON valide.`,
				},
				...images,
			],
		},
	];

	const res = await openai.chat.completions.create({
		model: "gpt-4o",
		messages,
		response_format: { type: "json_object" },
		temperature: 0.1,
	});

	const content = res.choices[0]?.message?.content;

	if (!content) {
		throw new Error("OpenAI n'a renvoyé aucun contenu pour le devis");
	}

	return JSON.parse(content);
}
