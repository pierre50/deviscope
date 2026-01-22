import { buildExpertSystemPrompt } from "../prompts/buildExpertPrompt";

export async function extractAndAnalyzeQuote(ctx: AIContext, openai) {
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

	const messages = [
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

	return JSON.parse(res.choices[0].message.content!);
}
