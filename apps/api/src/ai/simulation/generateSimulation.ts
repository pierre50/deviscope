import type { AIContext } from "@deviscope/shared";
import type OpenAI from "openai";
import { normalizeSimulationResult } from "../formatters/normalizeSimulationResult";
import { analyzeVisualContext } from "./analyzeVisualContext";
import { buildSimulationPrompt } from "./buildSimulationPrompt";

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
		context.postalCode ? `📍 Localisation : ${context.postalCode}` : null,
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

	// 3️⃣ Analyse visuelle si images présentes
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

			console.log(
				"✅ Analyse visuelle réussie - Indice confiance:",
				visualAnalysis.confidenceVisual,
			);
		} catch (error) {
			console.warn("⚠️ Analyse visuelle échouée, continue sans:", error);
			// On continue quand même, mais le devis sera moins précis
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

	// 6️⃣ Construction du prompt système enrichi
	const systemPrompt = buildSimulationPrompt(context, visualAnalysis);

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

	// 8️⃣ Appel à l'API avec retry en cas d'échec
	let attempts = 0;
	const maxAttempts = 2;
	let lastError: Error | null = null;

	while (attempts < maxAttempts) {
		try {
			const response = await openai.chat.completions.create({
				model: "gpt-4o", // ✅ Modèle plus performant pour calculs
				messages: [
					{ role: "system", content: systemPrompt },
					{ role: "user", content: userPrompt },
				],
				response_format: { type: "json_object" },
				temperature: 0.15, // ✅ Réduit pour plus de cohérence
				max_tokens: 4500, // ✅ Augmenté pour devis détaillés
			});

			const content = response.choices[0]?.message?.content;
			if (!content) {
				throw new Error("Réponse vide de l'IA");
			}

			// 9️⃣ Parsing et validation basique
			let result: any;
			try {
				result = JSON.parse(content);
			} catch (parseError) {
				throw new Error(
					`JSON invalide renvoyé par l'IA : ${parseError instanceof Error ? parseError.message : "erreur inconnue"}`,
				);
			}

			// Validation structure minimale
			if (
				!result.entete ||
				!result.chiffrage ||
				!result.chiffrage.detailsGeneraux
			) {
				throw new Error(
					"Structure JSON incomplète (manque entete ou chiffrage)",
				);
			}

			// 🔟 Normalisation ET correction automatique
			const normalized = normalizeSimulationResult(
				result,
				visualAnalysis,
				context,
			);

			console.log("✅ Simulation générée avec succès");
			console.log(
				`   - Nombre de postes : ${normalized.data.chiffrage.detailsGeneraux.length}`,
			);
			console.log(
				`   - Total TTC : ${normalized.data.chiffrage.totalTtcProbable.toFixed(2)} €`,
			);
			console.log(
				`   - Fiabilité : ${(normalized.data.fiabilite.indice * 100).toFixed(0)}%`,
			);

			return normalized;
		} catch (error) {
			attempts++;
			lastError = error instanceof Error ? error : new Error("Erreur inconnue");

			console.error(
				`❌ Tentative ${attempts}/${maxAttempts} échouée:`,
				lastError.message,
			);

			if (attempts < maxAttempts) {
				console.log("🔄 Nouvelle tentative...");
				await new Promise((resolve) => setTimeout(resolve, 1000)); // Attente 1s
			}
		}
	}

	// Si on arrive ici, toutes les tentatives ont échoué
	throw new Error(
		`Simulation échouée après ${maxAttempts} tentatives : ${lastError?.message || "erreur inconnue"}`,
	);
}
