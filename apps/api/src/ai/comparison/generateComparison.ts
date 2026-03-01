import type { AIContext, ComparisonAnalysis, Message } from "@deviscope/shared";
import type { FastifyInstance } from "fastify";
import type OpenAI from "openai";
import { normalizeComparisonResult } from "../formatters/normalizeComparisonResult";
import {
	buildComparisonTable,
	preGenerateComparisonData,
	prepareQuotesForComparison,
} from "./helpers/prepareComparisonData";
import { mockGenerateFinalComparison } from "./mockScript/mockGenerateFinalComparison";
import { generateFinalComparison } from "./openai/generateFinalComparison";

export async function generateComparison(
	context: AIContext,
	apis: { openai: OpenAI; fastify: FastifyInstance },
	onProgress: (status: string, message?: Message) => Promise<void>,
): Promise<ComparisonAnalysis.Result> {
	const { openai, fastify } = apis;
	const { quotes } = context;

	if (!quotes || quotes.length === 0) {
		throw new Error("Au moins un devis est requis pour la comparaison");
	}

	try {
		await onProgress("START_COMPARISON");

		const preGeneratedData = preGenerateComparisonData(quotes);
		const preparedQuotes = prepareQuotesForComparison(quotes);
		const tableauComparatif = buildComparisonTable(preparedQuotes);

		const { result: finalAnalysis, fullPromptCapture } =
			fastify.config.FAKE_DATA === "true"
				? await mockGenerateFinalComparison({ preGeneratedData })
				: await generateFinalComparison({
						openai,
						preparedQuotes,
						tableauComparatif,
						preGeneratedData,
						context,
					});

		const nextStepsFromGpt =
			finalAnalysis.prochainesEtapes || finalAnalysis.nextSteps || null;

		const finalData = {
			syntheseExecutive:
				finalAnalysis.syntheseExecutive || preGeneratedData.syntheseExecutive,
			classementFinal:
				finalAnalysis.classementFinal || preGeneratedData.classementFinal,
			analyseParDevis:
				finalAnalysis.analyseParDevis || preGeneratedData.analyseParDevis,
			alertesCritiques:
				finalAnalysis.alertesCritiques || preGeneratedData.alertesCritiques,
			recommandationFinale: finalAnalysis.recommandationFinale || {
				devisRecommande: preGeneratedData.classementFinal[0]?.devis || "",
				raisons: ["Meilleur score global"],
				conditions: [],
				alternatives: "",
			},
			prochainesEtapes: nextStepsFromGpt || [
				"Contacter l'entreprise recommandée sous 48h",
				"Vérifier les assurances et garanties",
				"Prévoir une visite technique avant signature",
			],
			tableauComparatif,
		};

		return normalizeComparisonResult(finalData, fullPromptCapture);
	} catch (error) {
		await onProgress("ERROR");
		throw error;
	}
}
