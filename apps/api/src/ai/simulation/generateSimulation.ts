import type { AIContext, Message, SimulationAnalysis } from "@deviscope/shared";
import type { FastifyInstance } from "fastify";
import type OpenAI from "openai";
import { normalizeSimulationResult } from "../formatters/normalizeSimulationResult";
import { buildPartialMessage } from "./messages/buildPartialMessage";
import { buildSimulationFinalMessage } from "./messages/buildSimulationFinalMessage";
import { mockAnalyzeProjectContext } from "./mockScript/mockAnalyzeProjectContext";
import { mockRunSimulationGeneration } from "./mockScript/mockRunSimulationGeneration";
import {
	type AnalyzeProjectResult,
	analyzeProjectContext,
} from "./openai/analyzeProjectContext";
import { buildSimulationPrompt } from "./openai/buildSimulationPrompt";

export async function generateSimulation(
	context: AIContext,
	apis: { openai: OpenAI; fastify: FastifyInstance },
	onProgress: (status: string, message?: Message) => Promise<void>,
): Promise<SimulationAnalysis.Result> {
	const { openai, fastify } = apis;
	const userDescription = context.history;

	const images = (context.files || [])
		.filter((f) => f.type === "image_url")
		.map((f) => ({
			type: "image_url" as const,
			image_url: { url: `data:${f.mimeType};base64,${f.value}` },
		}));

	if (
		images.length === 0 &&
		(!userDescription || userDescription.trim().length < 20)
	) {
		return { userError: "Manque d'information" };
	}

	// 1️⃣ Analyse projet
	await onProgress("SIMULATION_ANALYSIS");

	let visualAnalysis: AnalyzeProjectResult;
	try {
		visualAnalysis =
			fastify.config.FAKE_DATA === "true"
				? await mockAnalyzeProjectContext()
				: await analyzeProjectContext(
						images,
						context.category,
						openai,
						userDescription,
					);
		if (visualAnalysis?.userError)
			return { userError: visualAnalysis.userError };
	} catch (error) {
		console.warn("⚠️ Analyse projet échouée :", error);
		return { userError: "Analyse du projet impossible." };
	}

	// 2️⃣ Message partiel étape 1 → front
	const analysisMessage = await buildPartialMessage(
		visualAnalysis,
		context,
		fastify,
	);
	await onProgress("SIMULATION_GEN", analysisMessage);

	const classification = visualAnalysis.classification;
	if (!classification?.activeWorkTypes?.length) {
		return { userError: "Impossible de déterminer les corps de métier." };
	}

	// 3️⃣ Texte des fichiers uploadés
	const textFromFiles = (context.files || [])
		.filter((f) => f.type === "text")
		.map((f) => f.value)
		.join("\n\n");

	// 4️⃣ Génération GPT
	try {
		const { result, fullPromptCapture } =
			fastify.config.FAKE_DATA === "true"
				? await mockRunSimulationGeneration(classification)
				: await buildSimulationPrompt(
						context,
						classification,
						visualAnalysis,
						textFromFiles,
						openai,
					);

		return normalizeSimulationResult(
			result,
			visualAnalysis,
			classification,
			fullPromptCapture,
			context,
		);
	} catch (error) {
		throw error instanceof Error ? error : new Error("Erreur inconnue");
	}
}
