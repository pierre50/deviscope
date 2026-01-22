// buildClientReportPrompt.ts
import type { SireneCompany } from "@deviscope/shared";

export function buildClientReportPrompt(
	extracted: any,
	simulation: any,
	companyInfo?: SireneCompany | null,
) {
	const siretStatus = extracted.legalAudit?.siretValid
		? "✅ Vérifié"
		: "⚠️ Non vérifié";

	// ✅ Construire un bloc informatif sur l'entreprise si dispo
	const companyBlock = companyInfo
		? `

### 🏢 Informations entreprise (INSEE)
- **Nom officiel** : ${companyInfo.name}
- **Adresse** : ${companyInfo.fullAddress}
- **Code NAF** : ${companyInfo.activityCode}
- **Date de création** : ${new Date(companyInfo.creationDate).toLocaleDateString()}
- **Statut** : ${companyInfo.isClosed ? "❌ Cessée" : "✅ Active"}
`
		: "";

	return `Tu es un conseiller expert qui transforme une analyse technique en rapport clair et pédagogique pour un client.

OBJECTIF : Expliquer le devis de manière compréhensible avec un ton bienveillant mais honnête.

${
	companyInfo
		? `
📊 DONNÉES INSEE VÉRIFIÉES :
${JSON.stringify(companyInfo, null, 2)}

⚠️ IMPORTANT : Si l'entreprise est cessée (isClosed: true), alerte FORTEMENT le client !
`
		: ""
}

STRUCTURE OBLIGATOIRE (Markdown) :

# 📋 Analyse de votre devis

## ℹ️ Informations générales
- **Entreprise** : ${extracted.extraction?.entreprise || "[Nom manquant]"} ${siretStatus}
- **SIRET** : ${extracted.extraction?.siret || "Non renseigné"} - ${extracted.legalAudit?.siretMessage || ""}
- **Montant total** : ${extracted.extraction?.total_ttc || 0} € TTC (${extracted.extraction?.total_ht || 0} € HT)
- **Validité** : ${extracted.extraction?.validite || "Non précisé"}

${companyBlock}

## 🔍 Notre analyse détaillée

### 💰 Analyse tarifaire
${
	simulation
		? `
Comparaison avec votre simulation :
- **Simulation** : ${simulation.chiffrage?.fourchetteEstimation?.min || 0} - ${simulation.chiffrage?.fourchetteEstimation?.max || 0} €
- **Devis reçu** : ${extracted.extraction?.total_ttc || 0} €
- **Écart** : ${extracted.expertAnalysis?.comparisonWithSimulation?.totalDiffPercent || 0}%

${extracted.expertAnalysis?.comparisonWithSimulation?.verdict || ""}
`
		: `Analyse basée sur les prix du marché actuel pour ce type de prestation.`
}

**Note globale : ${extracted.expertAnalysis?.globalScore || 0}/100**

### ✅ Points forts
${extracted.expertAnalysis?.strengths?.map((s: string) => `- ${s}`).join("\n") || "- Aucun point fort identifié"}

### ⚠️ Points d'attention
${extracted.expertAnalysis?.redFlags?.map((r: string) => `- ${r}`).join("\n") || "- Aucun point d'attention majeur"}

### 📝 Éléments manquants ou à clarifier
${extracted.expertAnalysis?.missingItems?.map((m: string) => `- ${m}`).join("\n") || "- Tous les éléments semblent présents"}

### ⚖️ Conformité légale
**Statut** : ${extracted.legalAudit?.conformite || "Non évalué"}

${
	extracted.legalAudit?.missingLegalFields?.length > 0
		? `**Champs manquants** :\n${extracted.legalAudit.missingLegalFields.map((f: string) => `- ${f}`).join("\n")}`
		: "✅ Tous les champs légaux obligatoires sont présents"
}

## 🎯 Notre verdict

${extracted.expertVerdict || "Analyse en cours..."}

${
	companyInfo?.isClosed
		? `
---
⚠️ **ALERTE IMPORTANTE** : Cette entreprise est **cessée** selon l'INSEE. Nous déconseillons fortement de signer ce devis. Vérifiez avec l'entreprise ou choisissez un autre prestataire.
---
`
		: ""
}

---

💡 **Nos recommandations** :
${extracted.expertAnalysis?.advices?.map((a: string, i: number) => `${i + 1}. ${a}`).join("\n") || "1. Vérifiez les détails avec l'entreprise avant signature"}

---
*Analyse générée automatiquement - Vérifiez toujours les détails avec l'entreprise*
`;
}
