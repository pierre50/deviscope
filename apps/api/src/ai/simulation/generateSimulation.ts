import type { AIContext } from "@deviscope/shared";
import type OpenAI from "openai";
import { normalizeSimulationResult } from "../formatters/normalizeSimulationResult";
import { analyzeVisualContext } from "./analyzeVisualContext";
import { buildSimulationPrompt } from "./buildSimulationPrompt";
import { detectWorkTypeFromText } from "./getWorkTypes";

export async function generateSimulation(
	context: AIContext,
	apis: { openai: OpenAI },
	onProgress: (status: string) => Promise<void>,
) {
	const { openai } = apis;

	// 1️⃣ Construction de la description utilisateur enrichie
	const userDescription = [
		context.history
			?.map((h) => `Q: ${h.question}\nR: ${h.answer}`)
			.join("\n\n"),
	]
		.filter(Boolean)
		.join("\n\n");

	// 2️⃣ Extraction des images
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
		return { userError: "pas bon" };
	}

	let visualAnalysis = null;
	if (images.length > 0) {
		await onProgress("FILE_ANALYSIS");

		try {
			visualAnalysis = await analyzeVisualContext(
				images,
				context.category,
				openai,
				userDescription,
			);

			if (visualAnalysis?.userError) {
				return { userError: visualAnalysis.userError };
			}
		} catch (error) {
			console.warn("⚠️ Analyse visuelle échouée, continue sans:", error);
		}
	}

	await onProgress("SIMULATION_GEN");

	// 4️⃣ Extraction documents texte
	const textFromFiles = (context.files || [])
		.filter((f) => f.type === "text")
		.map((f) => f.value)
		.join("\n\n");

	// 5️⃣ Historique d'analyses passées
	const pastAnalysesText =
		(context.pastAnalyses || []).length > 0
			? (context.pastAnalyses || [])
					.map(
						(a, i) =>
							`ANALYSE ${i + 1} (${new Date(a.createdAt).toLocaleDateString("fr-FR")}):\n${JSON.stringify(a.data, null, 2)}`,
					)
					.join("\n---\n")
			: "";

	const visualWorkTypes =
		visualAnalysis?.technicalObservations?.workTypes ?? [];
	const textWorkTypes = detectWorkTypeFromText(userDescription);

	const workTypes = [...new Set([...visualWorkTypes, ...textWorkTypes])];

	// 6️⃣ Construction du prompt système enrichi
	const systemPrompt = buildSimulationPrompt(
		context,
		workTypes,
		visualAnalysis,
	);

	// 7️⃣ Construction du message utilisateur contextualisé
	const userPrompt = `
${
	visualAnalysis
		? `
═══════════════════════════════════════════════════════════════
📸 ANALYSE VISUELLE TECHNIQUE DISPONIBLE
═══════════════════════════════════════════════════════════════
${JSON.stringify(visualAnalysis, null, 2)}

⚠️ IMPORTANT : 
- Utilise ces données techniques comme base de ton chiffrage
- Les dimensions sont estimées (±10-15% d'erreur possible)
- La complexité détectée doit influencer tes temps de pose
- Liste dans "notVisibleButCritical" doit apparaître impérativement dans "scenariosDecouverte"

`
		: `
⚠️ PAS D'ANALYSE VISUELLE DISPONIBLE
→ Travaille uniquement avec la description textuelle ci-dessous
→ Sois plus prudent sur les quantités (fourchettes larges)
`
}

${
	pastAnalysesText
		? `
═══════════════════════════════════════════════════════════════
📊 HISTORIQUE D'ANALYSES PRÉCÉDENTES
═══════════════════════════════════════════════════════════════
${pastAnalysesText}
`
		: ""
}

${
	textFromFiles
		? `
═══════════════════════════════════════════════════════════════
📄 DOCUMENTS FOURNIS PAR L'UTILISATEUR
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
   - Fournis impérativement pour CHAQUE ligne : "tempsEstime", "tauxHoraire", "fournitures".
   - ⚠️ METS LES TOTAUX HT À 0 (le système s'en occupe).

2. ANALYSE & RISQUES (OBLIGATOIRE) :
   - "expertiseVisuelle" : Rédige une analyse technique de l'état actuel et des contraintes (2-3 phrases).
   - "scenariosDecouverte" : Liste 3 risques concrets (ex: support instable, humidité cachée). 
     Chaque scénario doit avoir un "risque", une "action", un "impact" et une "probabilite".
   - "conseilsTechniques" : Liste 3 à 5 conseils d'expert actionnables (DTU, matériaux, entretien).

⚠️ RÈGLE D'OR : Ne laisse AUCUN de ces champs vide. Ton expertise textuelle est aussi importante que tes chiffres.
  `.trim();

	const fullPromptCapture = {
		system: systemPrompt,
		user: userPrompt,
	};

	try {
		const response = await openai.chat.completions.create({
			model: "gpt-4o",
			messages: [
				{ role: "system", content: systemPrompt },
				{ role: "user", content: userPrompt },
			],
			response_format: { type: "json_object" },
			temperature: 0.05,
			max_tokens: 3000,
		});

		const content = response.choices[0]?.message?.content;
		if (!content) {
			throw new Error("Réponse vide de l'IA");
		}

		let result: any;
		try {
			result = JSON.parse(content);
		} catch (parseError) {
			throw new Error(
				`JSON invalide renvoyé par l'IA : ${parseError instanceof Error ? parseError.message : "erreur inconnue"}`,
			);
		}

		if (
			!result.entete ||
			!result.chiffrage ||
			!result.chiffrage.detailsGeneraux
		) {
			throw new Error("Structure JSON incomplète (manque entete ou chiffrage)");
		}

		const normalized = normalizeSimulationResult(
			result,
			visualAnalysis,
			workTypes,
			fullPromptCapture,
			context,
		);

		return normalized;
	} catch (error) {
		throw error instanceof Error ? error : new Error("Erreur inconnue");
	}
}
