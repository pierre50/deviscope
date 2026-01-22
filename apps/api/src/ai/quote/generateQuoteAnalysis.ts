import { normalizeQuoteResult } from "../formatters/normalizeQuoteResult";
import { extractAndAnalyzeQuote } from "./extractAndAnalyzeQuote";
import { generateClientReport } from "./generateClientReport";

export async function generateQuoteAnalysis(ctx: AIContext, openai) {
	const extracted = await extractAndAnalyzeQuote(ctx, openai);

	const reportMarkdown = await generateClientReport(
		extracted,
		ctx.simulation,
		openai,
	);

	return normalizeQuoteResult(ctx.category, extracted, reportMarkdown);
}
