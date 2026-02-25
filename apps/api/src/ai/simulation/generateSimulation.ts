import type { AIContext } from "@deviscope/shared";
import type OpenAI from "openai";
import { normalizeSimulationResult } from "../formatters/normalizeSimulationResult";
import {
	type AnalyzeProjectResult,
	analyzeProjectContext,
} from "./analyzeProjectContext";
import { buildSimulationPrompt } from "./buildSimulationPrompt";

function formatAnalysisToText(analysis: any): string {
	if (!analysis) return "NO TECHNICAL ANALYSIS AVAILABLE.";

	const {
		classification: c,
		technicalObservations: t,
		notVisibleButCritical: nvc,
	} = analysis;

	const fmtList = (list: string[]) =>
		list && list.length > 0 ? list.join(", ") : "None";

	const dims = t.dimensionsEstimated || {};
	const dimStr = Object.entries(dims)
		.filter(([_, val]) => val && val !== "")
		.map(([key, val]) => `${key}: ${val}`)
		.join(" | ");

	return `
### 1. CLASSIFICATION
- Intent: ${c.intent}
- Standing: ${c.standing}
- Emergency: ${c.isEmergency ? "YES (+20% on labor)" : "No"}
- Size: ${c.estimatedSize}
- WorkTypes: ${c.activeWorkTypes?.map((w: any) => `${w.workType} (${w.pourcentage}%)`).join(", ") || "N/A"}
- Overall Confidence: ${c.confidence || 0}

### 2. TECHNICAL SPECS
- Dimensions: ${dimStr || "Not measured"}
- Materials: ${fmtList(t.materials)}
- Current State: ${t.currentState || "Unknown"}
- Visible Defects: ${fmtList(t.defectsVisible)}
- Access Constraints: ${fmtList(t.accessConstraints)}
- Complexity: ${t.workComplexity}

### 3. EXPERT RISKS & TIMING
- Hidden Risks: ${fmtList(nvc)}
- Estimated Duration: ${analysis.estimatedWorkDuration || "To be defined"}
- Visual Evidence Score: ${analysis.confidenceVisual || 0}/100
`.trim();
}

function cleanProjectAnalysis(obj: any): any {
	if (Array.isArray(obj)) {
		const cleanedArray = obj
			.map(cleanProjectAnalysis)
			.filter(
				(v) =>
					v !== undefined &&
					v !== null &&
					v !== "" &&
					(Array.isArray(v) ? v.length > 0 : true),
			);
		return cleanedArray.length > 0 ? cleanedArray : undefined;
	}

	if (typeof obj === "object" && obj !== null) {
		const cleanedObj: any = {};
		Object.entries(obj).forEach(([key, value]) => {
			const cleanedValue = cleanProjectAnalysis(value);
			if (
				cleanedValue !== undefined &&
				cleanedValue !== null &&
				cleanedValue !== "" &&
				(typeof cleanedValue === "object"
					? Object.keys(cleanedValue).length > 0
					: true)
			) {
				cleanedObj[key] = cleanedValue;
			}
		});
		return Object.keys(cleanedObj).length > 0 ? cleanedObj : undefined;
	}

	return obj === "" ? undefined : obj;
}

export async function generateSimulation(
	context: AIContext,
	apis: { openai: OpenAI },
	onProgress: (status: string) => Promise<void>,
) {
	const { openai } = apis;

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

	// 1️⃣ Analyse projet complète (texte + image)
	onProgress("PROJECT_ANALYSIS");

	let projectAnalysis: AnalyzeProjectResult;
	try {
		projectAnalysis = await analyzeProjectContext(
			images,
			context.category,
			openai,
			userDescription,
		);

		if (projectAnalysis?.userError) {
			return { userError: projectAnalysis.userError };
		}
	} catch (error) {
		console.warn("⚠️ Analyse projet échouée :", error);
		return { userError: "Analyse du projet impossible." };
	}

	const classification = projectAnalysis.classification;

	if (!classification?.activeWorkTypes?.length) {
		return { userError: "Impossible de déterminer les corps de métier." };
	}

	// 2️⃣ Extraction documents texte
	const textFromFiles = (context.files || [])
		.filter((f) => f.type === "text")
		.map((f) => f.value)
		.join("\n\n");

	onProgress("SIMULATION_GEN");

	const cleanedAnalysis = cleanProjectAnalysis(projectAnalysis);

	// 4️⃣ Construction prompt système
	const systemPrompt = buildSimulationPrompt(
		context,
		classification,
		projectAnalysis,
	);

	// 5️⃣ Construction prompt utilisateur
	const userPrompt = `
### TECHNICAL DATA
${formatAnalysisToText(cleanedAnalysis)}

${textFromFiles ? `### DOCUMENTS\n${textFromFiles}` : ""}

### USER REQUEST
${userDescription || "No description provided."}

### MISSION: SENIOR ESTIMATOR
1. TECHNICAL BREAKDOWN: Provide "tempsEstime", "tauxHoraire", "fournitures" for EACH line.
2. EXPERTISE: 
   - "expertiseVisuelle": 2 tech sentences max.
   - "scenariosDecouverte": 3 risks (max 15 words each).
   - "conseilsTechniques": 3 specific tips.
3. CONSTRAINTS: No empty fields. Use strict JSON format.
`.trim();

	const fullPromptCapture = {
		system: systemPrompt,
		user: userPrompt,
	};

	try {
		console.time("buildSimulationPrompt");

		const response = await openai.chat.completions.create({
			model:
				classification.intent === "REPARATION" ? "gpt-4o-mini" : "gpt-4o",
			messages: [
				{ role: "system", content: systemPrompt },
				{ role: "user", content: userPrompt },
			],
			response_format: { type: "json_object" },
			temperature: 0.25,
			max_tokens: classification.intent === "REPARATION" ? 1500 : 3000,
		});
		console.log("usage:", response.usage);

		console.timeEnd("buildSimulationPrompt");

		const content = response.choices[0]?.message?.content;
		if (!content) throw new Error("Réponse vide de l'IA");

		const result = JSON.parse(content);

		if (
			!result.entete ||
			!result.chiffrage ||
			!result.chiffrage.detailsGeneraux
		) {
			throw new Error("Structure JSON incomplète");
		}

		return normalizeSimulationResult(
			result,
			projectAnalysis,
			classification,
			fullPromptCapture,
			context,
		);
	} catch (error) {
		throw error instanceof Error ? error : new Error("Erreur inconnue");
	}
}
