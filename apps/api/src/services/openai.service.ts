import type { AISimulationResult } from "@deviscope/shared";
import OpenAI from "openai";
import type { ChatCompletionMessageParam } from "openai/resources/chat/completions";

export interface DevisAnalysis {
	siren: string | null;
	totalTtc: number | null;
	mainDoeuvre: number | null;
	pieces: Array<{ nom: string; prix: number }>;
	markdownSummary: string;
	pointsVigilance: string[];
}

export class AIService {
	private openai: OpenAI;

	constructor(private fastify: any) {
		this.openai = new OpenAI({
			apiKey: process.env.OPENAI_API_KEY,
		});
	}
	async generateAnalysis(category: string, history: any[], images: string[]) {
		const description = history
			.map((h) => `${h.question}\nRéponse: ${h.answer}`)
			.join("\n\n");

		return this.generateSimulation({
			description,
			images,
			category,
		});

		let result;
		switch (type) {
			case "SIMULATION": {
				// On transforme le tableau history en texte clair pour le LLM
				const formattedHistory = history
					.map((h) => `Question: ${h.question}\nRéponse: ${h.answer}`)
					.join("\n\n");

				result = await this.generateSimulation({
					description: formattedHistory,
					images: imagesB64,
					category: chatState.answers.CHOIX_DOMAINE_SIMU?.[0] || "Général",
				});
				break;
			}
			// ... autres cas
		}

		return {
			data: result,
			metadata: {
				model: "gpt-4o",
				processed_at: new Date().toISOString(),
			},
		};
	}

	private async generateSimulation(context: {
		description: string;
		images: string[];
		category: string;
	}) {
		const systemPrompt: ChatCompletionMessageParam = {
			role: "system",
			content: `Tu es un Expert Consultant Senior (Auto, Bâtiment, Industrie).
    
    TON OBJECTIF : Fournir une analyse de terrain réaliste. Ne sois pas un simple "logiciel de devis", sois l'expert qui annonce la réalité des prix, même si c'est cher.

    CONSIGNES :
    1. DIAGNOSTIC LIBRE : Identifie précisément l'objet et sa valeur sur le marché.
    2. SCÉNARIOS : Ne donne pas un prix unique. Un expert envisage toujours trois paliers : 
       - Le "Visible" (ce qu'on voit sur la photo).
       - Le "Structurel" (ce qui est probablement touché derrière).
       - Le "Pessimiste" (le pire cas : VEI, structure HS, mise aux normes complète).
    3. RÉALISME DU MARCHÉ : Si un hayon de Toyota ou une réfection de salle de bain coûte 5000€, n'affiche pas 1000€. Base-toi sur les tarifs réels pratiqués en France.
    
    STRUCTURE DU JSON (STRICTE) :
    {
        "metadata": {
            "domain": "string",
            "detected_location": "string",
            "confidence_index": number
        },
        "expertise_visuelle": "Analyse type 'ChatGPT Vision' : Identifie l'objet, la gravité, et surtout ce qui va faire 'exploser' la facture (dommages cachés).",
        "chiffrage": {
            "total_ttc_probable": number,
            "fourchette_estimation": { "min": number, "max": number },
            "details_generaux": [
                { "item": "string", "estimation_paliers": "ex: 2000€ - 3500€", "remarque": "string" }
            ]
        },
        "devis_markdown": "Génère un RAPPORT D'EXPERTISE complet. 
           # Expertise : [Nom de l'objet]
           ## 1. Diagnostic des dommages
           ## 2. Analyse des coûts par scénarios (Min / Réaliste / Pessimiste)
           ## 3. Verdict de l'expert (Réparable, Risque de perte totale, etc.)",
        "conseils_techniques": ["string"]
    }`,
		};

		const messages: ChatCompletionMessageParam[] = [
			systemPrompt,
			{
				role: "user",
				content: [
					{
						type: "text",
						text: `ANALYSE CETTE DEMANDE :\n${context.description}\nCatégorie : ${context.category}`,
					},
					...context.images.map((img) => ({
						type: "image_url" as const,
						image_url: { url: `data:image/jpeg;base64,${img}` },
					})),
				],
			},
		];

		try {
			const response = await this.openai.chat.completions.create({
				model: "gpt-4o",
				messages,
				response_format: { type: "json_object" },
				temperature: 0.2,
				max_tokens: 4000,
			});

			const content = response.choices?.[0]?.message?.content;
			if (!content) throw new Error("Réponse IA vide");

			let result: any;
			try {
				result = JSON.parse(content);
			} catch (e) {
				throw new Error("Erreur de format JSON");
			}

			return {
				data: {
					expertise: result.expertise_visuelle,
					priceRange: {
						min: result.chiffrage?.fourchette_estimation?.min ?? 0,
						max: result.chiffrage?.fourchette_estimation?.max ?? 0,
					},
					devisMarkdown: result.devis_markdown,
					technicalPoints: result.conseils_techniques ?? [],
					breakdown: result.chiffrage,
				},
				metadata: {
					domain: result.metadata?.domain ?? "Général",
					location: result.metadata?.detected_location ?? "Non détectée",
					confidenceIndex: result.metadata?.confidence_index ?? 0,
					category: context.category,
					analyzedAt: new Date().toISOString(),
				},
			};
		} catch (error) {
			this.fastify.log.error(error, "Estimation Error");
			throw new Error("Erreur lors de la génération de l'expertise.");
		}
	}

	/*private async analyzeDocument(fileBase64: string): Promise<DevisAnalysis> {
		try {
			const response = await this.openai.chat.completions.create({
				model: "gpt-4o-mini",
				messages: [
					{
						role: "system",
						content: `Tu es un expert en audit automobile. Extrais les données du document. 
                        Cherche le SIREN (9 chiffres). Réponds uniquement en JSON.`,
					},
					{
						role: "user",
						content: [
							{ type: "text", text: "Analyse ce devis." },
							{
								type: "image_url",
								image_url: { url: `data:image/jpeg;base64,${fileBase64}` },
							},
						],
					},
				],
				response_format: { type: "json_object" },
				temperature: 0.1,
			});

			const content = response.choices[0].message.content;
			return JSON.parse(content || "{}") as DevisAnalysis;
		} catch (error) {
			this.fastify.log.error(`OpenAI Analysis Error: ${error}`);
			throw new Error("Erreur lors de la lecture du document par l'IA.");
		}
	}

	private async runSimulation(extractedData: DevisAnalysis, legalData: any) {
		try {
			const response = await this.openai.chat.completions.create({
				model: "gpt-4o-mini",
				messages: [
					{
						role: "system",
						content:
							"Compare les données du devis avec les informations légales de Deviscope. Identifie les risques.",
					},
					{
						role: "user",
						content: JSON.stringify({
							devis: extractedData,
							officiel: legalData,
						}),
					},
				],
				response_format: { type: "json_object" },
			});

			return JSON.parse(response.choices[0].message.content || "{}");
		} catch (error) {
			this.fastify.log.error(`OpenAI Simulation Error: ${error}`);
			throw new Error("Erreur lors de la simulation du devis.");
		}
	}*/
}
