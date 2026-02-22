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
- La complexité détectée doit influencer tes tarifs horaires
- Liste dans "notVisibleButCritical" doit apparaître dans scenariosDecouverte

`
		: `
⚠️ PAS D'ANALYSE VISUELLE DISPONIBLE
→ Travaille uniquement avec la description textuelle ci-dessous
→ Sois plus prudent sur les quantités (fourchettes larges)
→ Augmente les facteurs limitants dans fiabiliteDevis
`
}

${
	pastAnalysesText
		? `
═══════════════════════════════════════════════════════════════
📊 HISTORIQUE D'ANALYSES PRÉCÉDENTES
═══════════════════════════════════════════════════════════════
${pastAnalysesText}

💡 Utilise cet historique pour :
- Détecter des évolutions (ex: aggravation d'une fissure)
- Capitaliser sur des infos validées précédemment
- Maintenir la cohérence si c'est le même projet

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
${userDescription || "Aucune description textuelle fournie. Base-toi uniquement sur l'analyse visuelle."}

═══════════════════════════════════════════════════════════════
🎯 INSTRUCTIONS FINALES
═══════════════════════════════════════════════════════════════

1. Produis un chiffrage RÉALISTE par paliers :
   - totalHtProbable = scénario le plus probable
   - fourchetteEstimation.min = scénario optimiste (-15%)
   - fourchetteEstimation.max = scénario pessimiste (+15% + aléas)

2. VÉRIFIE TES CALCULS ligne par ligne avant envoi :
   ✓ Chaque totalHt = (temps × taux) + fournitures
   ✓ Somme des totalHt = totalHtProbable
   ✓ TVA correctement appliquée (5.5% ou 20%)
   ✓ TTC = HT + TVA (au centime près)

3. Sois EXHAUSTIF sur les postes :
   - Ne manque aucune étape du chantier
   - Inclus les "petits" postes (finitions, nettoyage)
   - Anticipe les découvertes probables

4. Adapte les TARIFS selon la complexité détectée :
   - Simple : taux bas de fourchette
   - Moyenne : taux médian
   - Complexe : taux haut + majoration

5. Fournis des CONSEILS TECHNIQUES actionnables :
   - Conformité règlementaire
   - Meilleures pratiques métier
   - Pièges à éviter
   - Timing optimal

⚠️ SI UN SEUL CALCUL EST FAUX, LE DEVIS ENTIER EST INUTILISABLE.
Prends le temps de bien vérifier avant de renvoyer le JSON.
  `.trim();

	try {
		const response = await openai.chat.completions.create({
			model: "gpt-4o",
			messages: [
				{ role: "system", content: systemPrompt },
				{ role: "user", content: userPrompt },
			],
			response_format: { type: "json_object" },
			temperature: 0.15,
			max_tokens: 4500,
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
			context,
		);

		return normalized;
	} catch (error) {
		throw error instanceof Error ? error : new Error("Erreur inconnue");
	}
}
