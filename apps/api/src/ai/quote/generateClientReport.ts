import { buildClientReportPrompt } from "../prompts/buildClientReportPrompt";

export async function generateClientReport(
	extracted: any,
	simulation?: any,
	openai,
) {
	const messages = [
		{
			role: "system",
			content: buildClientReportPrompt(extracted, simulation),
		},
		{
			role: "user",
			content: JSON.stringify({ extracted, simulation }, null, 2),
		},
	];

	const res = await openai.chat.completions.create({
		model: "gpt-4o",
		messages,
		temperature: 0.4,
	});

	return res.choices[0].message.content;
}
