// services/ai/simulation/generateSimulation.ts
import type { AIContext } from "@deviscope/shared";
import type OpenAI from "openai";
import { normalizeSimulationResult } from "../formatters/normalizeSimulationResult";
import { buildSimulationPrompt } from "../prompts/buildSimulationPrompt";
import { analyzeVisualContext } from "./analyzeVisualContext";

export async function generateSimulation(
	context: AIContext,
	apis: { openai: OpenAI },
	onProgress: (status: string) => Promise<void>,
) {
	const { openai } = apis;
	// 1️⃣ Analyse visuelle si images présentes

	const description =
		context.history
			?.map((h) => `${h.question}\nRéponse: ${h.answer}`)
			.join("\n\n") || "";

	const images = (context.files || [])
		.filter((f) => f.type === "image_url")
		.map((f) => ({
			type: "image_url" as const,
			image_url: { url: `data:${f.mimeType};base64,${f.value}` },
		}));

	// 1️⃣ Analyse visuelle si images présentes + AVEC la description
	let visualAnalysis = null;
	if (images.length > 0) {
		onProgress("FILE_ANALYSIS");

		try {
			visualAnalysis = await analyzeVisualContext(
				images,
				context.category,
				openai,
				description,
			);
		} catch (error) {
			console.warn("Analyse visuelle échouée, continue sans:", error);
		}
	}

	onProgress("SIMULATION_GEN");

	const textFromFiles = (context.files || [])
		.filter((f) => f.type === "text")
		.map((f) => f.value)
		.join("\n\n");

	const pastAnalysesText =
		(context.pastAnalyses || []).length > 0
			? (context.pastAnalyses || [])
					.map((a, i) => `ANALYSE ${i + 1}: ${JSON.stringify(a.data)}`)
					.join("\n---\n")
			: "";

	// 3️⃣ Génération de la simulation avec prompt expert
	const systemPrompt = buildSimulationPrompt(context.category, visualAnalysis);

	const messages = [
		{ role: "system" as const, content: systemPrompt },
		{
			role: "user" as const,
			content: `
${visualAnalysis ? `📸 ANALYSE VISUELLE TECHNIQUE :\n${JSON.stringify(visualAnalysis, null, 2)}\n\n` : ""}
${pastAnalysesText ? `📊 HISTORIQUE D'ANALYSES :\n${pastAnalysesText}\n\n` : ""}
${textFromFiles ? `📄 DOCUMENTS FOURNIS :\n${textFromFiles}\n\n` : ""}
💬 DEMANDE UTILISATEUR :\n${description}

---
INSTRUCTIONS :
1. Utilise l'analyse visuelle comme base technique
2. Intègre les historiques si pertinents
3. Produis un chiffrage réaliste par paliers (min/probable/max)
4. Respecte le format JSON imposé
      `.trim(),
		},
	];

	const response = await openai.chat.completions.create({
		model: "gpt-4o-mini",
		messages,
		response_format: { type: "json_object" },
		temperature: 0.2,
		max_tokens: 4000,
	});

	const content = response.choices[0]?.message?.content;
	if (!content) throw new Error("Simulation échouée");

	const result = JSON.parse(content);
	return normalizeSimulationResult(result, visualAnalysis, context);
}
