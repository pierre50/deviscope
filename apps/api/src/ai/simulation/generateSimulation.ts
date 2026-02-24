import type { AIContext } from "@deviscope/shared";
import type OpenAI from "openai";
import { normalizeSimulationResult } from "../formatters/normalizeSimulationResult";
import {
	type AnalyzeProjectResult,
	analyzeProjectContext,
} from "./analyzeProjectContext";
import { buildSimulationPrompt } from "./buildSimulationPrompt";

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
	await onProgress("PROJECT_ANALYSIS");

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

	// 3️⃣ Historique d'analyses passées
	const pastAnalysesText =
		(context.pastAnalyses || []).length > 0
			? (context.pastAnalyses || [])
					.map(
						(a, i) =>
							`ANALYSE ${i + 1} (${new Date(a.createdAt).toLocaleDateString(
								"fr-FR",
							)}):\n${JSON.stringify(a.data, null, 2)}`,
					)
					.join("\n---\n")
			: "";

	await onProgress("SIMULATION_GEN");

	// 4️⃣ Construction prompt système
	const systemPrompt = buildSimulationPrompt(
		context,
		classification,
		projectAnalysis,
	);

	// 5️⃣ Construction prompt utilisateur
	const userPrompt = `
${
	projectAnalysis
		? `
═══════════════════════════════════════════════════════════════
📊 ANALYSE TECHNIQUE PROJET
═══════════════════════════════════════════════════════════════
${JSON.stringify(projectAnalysis, null, 2)}

⚠️ IMPORTANT :
- Utilise ces données comme base de ton chiffrage.
- Les dimensions sont estimées (±10-15%).
- La complexité détectée doit influencer les temps.
- "notVisibleButCritical" doit apparaître dans "scenariosDecouverte".
`
		: `
⚠️ AUCUNE ANALYSE TECHNIQUE DISPONIBLE
→ Travaille uniquement avec la description textuelle.
→ Sois plus prudent sur les quantités.
`
}

${
	pastAnalysesText
		? `
═══════════════════════════════════════════════════════════════
📊 HISTORIQUE D'ANALYSES
═══════════════════════════════════════════════════════════════
${pastAnalysesText}
`
		: ""
}

${
	textFromFiles
		? `
═══════════════════════════════════════════════════════════════
📄 DOCUMENTS FOURNIS
═══════════════════════════════════════════════════════════════
${textFromFiles}
`
		: ""
}

═══════════════════════════════════════════════════════════════
💬 DEMANDE UTILISATEUR
═══════════════════════════════════════════════════════════════
${userDescription || "Aucune description textuelle fournie."}

═══════════════════════════════════════════════════════════════
🎯 MISSION : EXPERT MÉTREUR & CONSEILLER
═══════════════════════════════════════════════════════════════

1. DÉCOMPOSITION TECHNIQUE (ZÉRO CALCUL IA) :
   - Fournis pour CHAQUE ligne : "tempsEstime", "tauxHoraire", "fournitures".
   - Mets les totaux HT à 0.

2. ANALYSE & RISQUES (OBLIGATOIRE) :
   - "expertiseVisuelle" : 2-3 phrases techniques.
   - "scenariosDecouverte" : 3 risques détaillés.
   - "conseilsTechniques" : 3 à 5 conseils actionnables.

⚠️ Ne laisse aucun champ vide.
`.trim();

	const fullPromptCapture = {
		system: systemPrompt,
		user: userPrompt,
	};

	try {
		const response = await openai.chat.completions.create({
			model: classification.intent === "REPARATION" ? "gpt-4o-mini" : "gpt-4o",
			messages: [
				{ role: "system", content: systemPrompt },
				{ role: "user", content: userPrompt },
			],
			response_format: { type: "json_object" },
			temperature: 0.25,
			max_tokens: classification.intent === "REPARATION" ? 1500 : 3000,
		});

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
