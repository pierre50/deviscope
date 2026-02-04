import type { AIContext } from "@deviscope/shared";
import OpenAI from "openai";
import { generateComparison } from "@/ai/comparison/generateComparison";
import { generateQuoteAnalysis } from "@/ai/quote/generateQuoteAnalysis";
import { generateSimulation } from "@/ai/simulation/generateSimulation";
import { SireneService } from "./sirene.service";

export class AIService {
	private openai: OpenAI;
	private sirene: SireneService;

	constructor(private fastify: any) {
		this.openai = new OpenAI({
			apiKey: fastify.config.OPENAI_API_KEY,
		});
		this.sirene = new SireneService(fastify);
	}

	async generateSimulation(
		context: AIContext,
		onProgress: (status: string) => Promise<void>,
	) {
		return await generateSimulation(
			context,
			{ openai: this.openai },
			onProgress,
		);
	}

	async generateQuoteAnalysis(
		context: AIContext,
		onProgress: (status: string) => Promise<void>,
	) {
		return await generateQuoteAnalysis(
			context,
			{
				openai: this.openai,
				sirene: this.sirene,
			},
			onProgress,
		);
	}

	async generateComparison(context: AIContext) {
		return await generateComparison(context, {
			openai: this.openai,
		});
	}
}
