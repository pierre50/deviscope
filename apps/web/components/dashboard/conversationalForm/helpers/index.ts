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
			const { devisInfo, legalAudit, expertAnalysis, expertVerdict } =
				data || {};
			// Sécurisation des valeurs
			const entreprise = devisInfo?.entreprise || "Entreprise non identifiée";
			const score = expertAnalysis?.globalScore || 0;
			const priceFeeling = expertAnalysis?.priceFeeling || "Non évalué";

			// Formatage du prix total du devis
			const totalDevis = devisInfo?.totalTtc
				? new Intl.NumberFormat("fr-FR", {
						style: "currency",
						currency: "EUR",
					}).format(devisInfo.totalTtc)
				: "Montant non extrait";

			// Gestion du statut légal (Siret, etc.)
			const isLegalOk = legalAudit?.siretValid && legalAudit?.insuranceMention;
			const legalStatus = isLegalOk
				? "✅ Entreprise vérifiée"
				: "⚠️ Points de vigilance légale";

			// Récupération du point fort principal
			const pointFort =
				expertAnalysis?.strengths?.[0] || "Détails techniques complets";
			return `### 📄 Analyse de devis : **${entreprise}**

${legalStatus}. Le montant total est de **${totalDevis}**.

#### 🎯 Verdict de l'expert
* **Note Globale :** **${score}/100**
* **Estimation tarifaire :** **${priceFeeling}**
* **Point fort :** ${pointFort}

> ⚖️ **L'avis de l'IA :** ${expertVerdict?.slice(0, 150)}${expertVerdict?.length > 150 ? "..." : ""}

---
👉 Cliquez sur le bouton **"Détails"** à droite pour voir l'audit légal complet et les éléments manquants.`;
		}
	}
}
