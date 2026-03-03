import type { AIContext, Message, SimulationAnalysis } from "@deviscope/shared";
import type { FastifyInstance } from "fastify";
import type OpenAI from "openai";
import { normalizeSimulationResult } from "../formatters/normalizeSimulationResult";
import { newMessage } from "../helpers/message";
import { buildPartialMessage } from "./messages/buildPartialMessage";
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
/*
	const content = `Lorem ipsum dolor sit amet, consectetur adipiscing elit. Fusce rutrum, libero ut scelerisque sodales, elit turpis aliquet diam, at molestie risus lectus sit amet metus. Ut id massa sit amet est commodo iaculis non non justo. Vestibulum at lorem quam. Aenean eros ipsum, vulputate maximus risus ut, aliquam mollis felis. Proin eget sollicitudin odio. Phasellus ultricies efficitur condimentum. Maecenas vel dictum sapien. Sed mollis diam commodo metus blandit condimentum. Pellentesque at faucibus sem, id iaculis mi. In ipsum lectus, sodales ac tempus nec, volutpat id libero. Nam bibendum vel erat sed pulvinar. Donec vel varius dui. Suspendisse tincidunt finibus scelerisque. Nunc vel tortor sit amet est ornare tristique sed at est. Aliquam erat volutpat. In sed felis pretium, mattis sem vel, sodales augue.

Sed nunc augue, molestie quis volutpat et, ornare vitae sem. Praesent suscipit ac nunc vitae fermentum. Sed turpis libero, venenatis sed dapibus quis, tristique sit amet massa. Donec rutrum pharetra magna, vitae condimentum massa vehicula non. Maecenas est urna, interdum quis turpis non, sodales eleifend felis. Sed cursus tortor nec porta ornare. Aliquam erat volutpat. Quisque ullamcorper tempor libero, ac euismod ante congue eu. Suspendisse convallis lectus ligula, id volutpat nulla viverra interdum. Nulla vel lobortis lorem, id elementum massa. Quisque bibendum ullamcorper nisi, a viverra justo aliquam sit amet. Fusce finibus blandit enim sed vestibulum. Pellentesque quis eleifend mauris. Aliquam tristique leo diam, in laoreet nisl posuere eu. Proin sit amet nibh non orci gravida fringilla at placerat orci. Lorem ipsum dolor sit amet, consectetur adipiscing elit.`;
	await onProgress(
		"SIMULATION_GEN",
		await newMessage(context.projectId, { content }, fastify),
	);
	await new Promise((resolve) =>
		setTimeout(resolve, 5000 + Math.random() * 1000),
	);
	await onProgress(
		"SIMULATION_GEN",
		await newMessage(context.projectId, { content }, fastify),
	);
	await new Promise((resolve) =>
		setTimeout(resolve, 5000 + Math.random() * 1000),
	);
	await onProgress(
		"SIMULATION_GEN",
		await newMessage(context.projectId, { content }, fastify),
	);
	await new Promise((resolve) =>
		setTimeout(resolve, 5000 + Math.random() * 1000),
	);
	return { userError: "Manque d'information" };*/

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
