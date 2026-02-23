import type { ProjectAnalysisType } from "@deviscope/shared";

export function getAnalyseMessage(type: ProjectAnalysisType, data: any) {
	switch (type) {
		case "simulation": {
			const { entete, chiffrage, metreEstime, conseilsTechniques, fiabilite } =
				data || {};

			const metier = entete?.titreMetier || "Expertise Technique";
			const synthese = entete?.syntheseProjet || "Analyse de votre projet";
			const lieu = entete?.localisationStylisee || "votre secteur";

			const formatCurrency = (value?: number) =>
				typeof value === "number"
					? new Intl.NumberFormat("fr-FR", {
							style: "currency",
							currency: "EUR",
						}).format(value)
					: undefined;

			const total = formatCurrency(chiffrage?.totalTtcProbable);
			const min = formatCurrency(chiffrage?.fourchetteEstimation?.min);
			const max = formatCurrency(chiffrage?.fourchetteEstimation?.max);

			let budgetLine = "Non chiffré";
			if (min && max) {
				budgetLine = `Entre **${min}** et **${max}**`;
			} else if (total) {
				budgetLine = total;
			}

			const surfaces =
				metreEstime?.items
					?.filter((i: any) => i.label?.toLowerCase().includes("surface"))
					.map(
						(i: any) =>
							`* **${i.label} :** ${i.valeur}${i.precision ? ` (${i.precision})` : ""}`,
					)
					.join("\n") || "* Surfaces non précisées";

			const conseil =
				conseilsTechniques?.[0] ||
				"Vérifiez les assurances de votre artisan avant de signer.";

			const fiabilitePct =
				typeof fiabilite?.indice === "number"
					? Math.round((fiabilite.indice ?? 0) * 100)
					: null;

			return `### 🏠 Analyse terminée : **${metier}**

${synthese} à **${lieu}**.

#### 📊 Estimation budgétaire
* **Budget estimatif :** ${budgetLine}

#### 📐 Métrés estimés
${surfaces}

${
	fiabilitePct !== null
		? `#### 🔎 Fiabilité
* **Indice de confiance :** ${fiabilitePct}%`
		: ""
}

> 💡 **Conseil :** ${conseil}`;
		}
		case "quote_analysis": {
			const { rawExtraction, legalAudit, technicalAnalysis, verdict } =
				data || {};

			const entreprise =
				legalAudit?.companyName ||
				rawExtraction?.entreprise ||
				"Entreprise non identifiée";
			const score = verdict?.globalScore ?? 0;
			const priceFeeling = technicalAnalysis?.priceFeeling || "Non évalué";

			const totalDevis = rawExtraction?.totalTtc
				? new Intl.NumberFormat("fr-FR", {
						style: "currency",
						currency: "EUR",
					}).format(rawExtraction.totalTtc)
				: "Montant non extrait";

			const hasCriticalHealth = legalAudit?.healthStatus === "CRITICAL";
			const isRgeOk = legalAudit?.isRge || false;
			const isSiretOk = legalAudit?.siretValid || false;
			const hasInsurance = legalAudit?.insuranceMention || false;

			let legalStatus = "";
			if (hasCriticalHealth) {
				legalStatus = "🚨 **ALERTE CRITIQUE** - Santé légale (BODACC)";
			} else if (isSiretOk && hasInsurance) {
				legalStatus = isRgeOk
					? "✅ **Entreprise vérifiée & RGE**"
					: "✅ **Entreprise vérifiée**";
			} else {
				legalStatus = "⚠️ **Points de vigilance légale**";
			}

			const pointFort =
				technicalAnalysis?.strengths?.[0] || "Analyse disponible";
			const avisExpert = verdict?.expertVerdict || "Aucun avis disponible.";

			return `### 📄 Analyse de devis : **${entreprise}**

${legalStatus}. Le montant total est de **${totalDevis}**.

#### 🎯 Verdict de l'expert
* **Note Globale :** **${score}/100**
* **Estimation tarifaire :** **${priceFeeling}**
* **Point fort :** ${pointFort}

> ⚖️ **L'avis de l'IA :** ${avisExpert.slice(0, 160)}${avisExpert.length > 160 ? "..." : ""}`;
		}
	}
}
