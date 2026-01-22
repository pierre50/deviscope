// generateClientReport.ts
import type { AIMessage, SireneCompany } from "@deviscope/shared";
import type OpenAI from "openai";
import { buildClientReportPrompt } from "../prompts/buildClientReportPrompt";

export async function generateClientReport(
	extracted: any,
	openai: OpenAI,
	simulation?: any,
	companyInfo?: SireneCompany | null, // ✅ Nouvelle param
) {
	const messages: AIMessage[] = [
		{
			role: "system",
			content: buildClientReportPrompt(extracted, simulation, companyInfo),
		},
		{
			role: "user",
			content: JSON.stringify({ extracted, simulation, companyInfo }, null, 2),
		},
	];

	const res = await openai.chat.completions.create({
		model: "gpt-4o",
		messages,
		temperature: 0.4,
	});

	const content = res.choices[0]?.message?.content;
	if (!content) throw new Error("OpenAI n'a renvoyé aucun contenu");

	return content;
}
