import type { AIContext } from "@deviscope/shared";
import OpenAI from "openai";
import { generateComparison } from "@/ai/comparison/generateComparison";
import { generateQuoteAnalysis } from "@/ai/quote/generateQuoteAnalysis";
import { generateSimulation } from "@/ai/simulation/generateSimulation";
import { BodaccService } from "./bodacc.service";
import { RgeService } from "./rge.services";
import { SireneService } from "./sirene.service";

export class AIService {
	private openai: OpenAI;
	private sirene: SireneService;
	private bodacc: BodaccService;
	private rge: RgeService;

	constructor(private fastify: any) {
		this.openai = new OpenAI({
			apiKey: fastify.config.OPENAI_API_KEY,
		});
		this.sirene = new SireneService(fastify);
		this.bodacc = new BodaccService(fastify);
		this.rge = new RgeService(fastify);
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
				bodacc: this.bodacc,
				rge: this.rge,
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
