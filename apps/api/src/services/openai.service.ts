import type { AIContext } from "@deviscope/shared";
import OpenAI from "openai";
import { generateComparison } from "@/ai/comparison/generateComparison";
import { generateQuoteAnalysis } from "@/ai/quote/generateQuoteAnalysis";
import { generateSimulation } from "@/ai/simulation/generateSimulation";
//import { randomDelay } from "@/utils/utils";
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

	async generateSimulation(context: AIContext) {
		return await generateSimulation(context, { openai: this.openai });
	}

	async generateQuoteAnalysis(context: AIContext) {
		return await generateQuoteAnalysis(context, {
			openai: this.openai,
			sirene: this.sirene,
		});
	}

	async generateComparison(context: AIContext) {
		return await generateComparison(context, {
			openai: this.openai,
		});
	}

	/*
	 NO FONCTIONAL YET
	
	async generateImmoSimulation(scrapedData: any) {
		const BATCH_SIZE = 5;
		const images = scrapedData.images;
		const batches = [];

		for (let i = 0; i < images.length; i += BATCH_SIZE) {
			batches.push(images.slice(i, i + BATCH_SIZE));
		}

		this.fastify.log.info(
			`Analyzing ${images.length} images in ${batches.length} batches`,
		);

		const analyses: any[] = [];

		for (let i = 0; i < batches.length; i++) {
			const batch = batches[i];

			this.fastify.log.info(
				`Processing batch ${i + 1}/${batches.length} (${batch.length} images)`,
			);

			try {
				const analysis = await this.analyzeBatch(batch, scrapedData, i + 1);
				analyses.push(analysis);

				if (i < batches.length - 1) {
					await randomDelay(1000, 2000);
				}
			} catch (error: any) {
				this.fastify.log.error(`Batch ${i + 1} failed: ${error.message}`);
			}
		}

		return this.synthesizeAnalyses(analyses, scrapedData);
	}

	private async analyzeBatch(
		imageUrls: string[],
		scrapedData: any,
		batchNumber: number,
	) {
		const imageMessages = imageUrls.map((url) => ({
			type: "image_url",
			image_url: { url, detail: "high" },
		}));

		const response = await this.openai.chat.completions.create({
			model: "gpt-4o",
			temperature: 0.2,
			max_tokens: 4000,
			response_format: { type: "json_object" },
			messages: [
				{
					role: "user",
					content: [
						{
							type: "text",
							text: `Analyse ce lot ${batchNumber} de photos d'un bien immobilier.

Titre: ${scrapedData.title}
Description: ${scrapedData.description.substring(0, 500)}

Pour chaque pièce visible, identifie :
1. Type de pièce
2. État actuel (excellent/bon/moyen/mauvais)
3. Travaux nécessaires
4. Estimation du coût (faible/moyen/élevé)

Réponds UNIQUEMENT en JSON valide :
{
  "pieces": [
    {
      "type": "cuisine",
      "etat": "moyen",
      "travaux": ["..."],
      "cout_estime": "moyen"
    }
  ]
}`,
						},
						...imageMessages,
					],
				},
			],
		});

		return JSON.parse(response.choices[0].message.content!);
	}

	private async synthesizeAnalyses(analyses: any[], scrapedData: any) {
		const allPieces = analyses.flatMap((a) => a.pieces || []);

		const response = await this.openai.chat.completions.create({
			model: "gpt-4o",
			temperature: 0.2,
			max_tokens: 4000,
			response_format: { type: "json_object" },
			messages: [
				{
					role: "user",
					content: `Voici l'analyse détaillée d'un bien immobilier par pièce :

${JSON.stringify(allPieces, null, 2)}

Informations du bien :
- Titre: ${scrapedData.title}
- Prix: ${scrapedData.metadata?.price || "N/A"} €
- Surface: ${scrapedData.metadata?.surface || "N/A"} m²

Fournis une synthèse complète en JSON uniquement :
{
  "vue_ensemble": "...",
  "budget_travaux": {
    "min": 10000,
    "max": 25000
  },
  "travaux_prioritaires": ["...", "..."],
  "travaux_optionnels": ["...", "..."],
  "potentiel_valorisation": "...",
  "avis_final": "bon plan / à éviter / pour bricoleur"
}`,
				},
			],
		});

		const synthese = JSON.parse(response.choices[0].message.content!);

		return {
			pieces: allPieces,
			synthese,
			metadata: {
				totalImages: scrapedData.images.length,
				batchesProcessed: analyses.length,
			},
		};
	}*/
}
