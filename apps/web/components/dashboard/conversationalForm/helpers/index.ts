import type { ProjectAnalysisType } from "@deviscope/shared";

export function getAnalyseMessage(type: ProjectAnalysisType, data: any) {
	switch (type) {
		case "simulation": {
			const { entete, chiffrage, metreEstime, conseilsTechniques } = data || {};

			// Sécurisation des valeurs
			const metier = entete?.titreMetier || "Expertise Technique";
			const synthese = entete?.syntheseProjet || "Analyse de votre projet";
			const lieu = entete?.localisationStylisee || "votre secteur";

			// Formatage du prix (ex: 780,70 €)
			const budget = chiffrage?.totalTtcProbable
				? new Intl.NumberFormat("fr-FR", {
						style: "currency",
						currency: "EUR",
					}).format(chiffrage.totalTtcProbable)
				: "Non chiffré";

			const surface = metreEstime?.surfaceM2 || "Surcharge non précisée";
			const conseil =
				conseilsTechniques?.[0] ||
				"Vérifiez les assurances de votre artisan avant de signer.";

			return `### 🏠 Analyse terminée : **${metier}**

${synthese} à **${lieu}**.

#### 📊 Estimation Budgétaire
* **Budget Probable :** **${budget}**
* **Surface estimée :** ~${surface}

> 💡 **Conseil :** ${conseil}

---
👉 Cliquez sur le bouton **"Détails"** à droite pour consulter le rapport complet et les scénarios de risques.`;
		}
		case "quote_analysis": {
			// Dans ton JSON, l'objet racine a une propriété "data"
			// qui contient directement legalAudit, rawExtraction, etc.
			const { rawExtraction, legalAudit, technicalAnalysis, verdict } =
				data.data || {};

			// Sécurisation des valeurs (ton JSON a [Nom de l'entreprise] ou null)
			const entreprise =
				legalAudit?.companyName ||
				rawExtraction?.entreprise ||
				"Entreprise non identifiée";
			const score = verdict?.globalScore ?? 0;
			const priceFeeling = technicalAnalysis?.priceFeeling || "Non évalué";

			// Formatage du prix total (1881 dans ton JSON)
			const totalDevis = rawExtraction?.totalTtc
				? new Intl.NumberFormat("fr-FR", {
						style: "currency",
						currency: "EUR",
					}).format(rawExtraction.totalTtc)
				: "Montant non extrait";

			// Logique de statut basée sur ton JSON
			// Ici : siretValid est false, insuranceMention est false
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
				// Dans ton exemple, on va tomber ici car siretValid: false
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

> ⚖️ **L'avis de l'IA :** ${avisExpert.slice(0, 160)}${avisExpert.length > 160 ? "..." : ""}

---
👉 Cliquez sur le bouton **"Détails"** à droite pour voir l'audit légal complet et les éléments manquants.`;
		}
	}
}
