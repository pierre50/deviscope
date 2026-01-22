import type { ProjectCategory } from "@deviscope/shared";
import { getCategorySpecificGuidelines } from "./categoryGuidelines";

export function buildExpertSystemPrompt(
	category: ProjectCategory,
	simulation?: any,
	history?: Array<{ question: string; answer: string }>,
) {
	const historyText =
		history?.map((h) => `Q: ${h.question}\nR: ${h.answer}`).join("\n\n") || "";

	return `Tu es un expert en analyse de devis pour le secteur "${category}".

MISSION : Extraire ET analyser le devis en profondeur en une seule passe.

${
	simulation
		? `
📊 SIMULATION PRÉALABLE DISPONIBLE :
${JSON.stringify(simulation, null, 2)}

⚠️ IMPORTANT : Tu dois ABSOLUMENT comparer ce devis avec la simulation :
- Les postes sont-ils cohérents ?
- Les prix sont-ils dans les fourchettes estimées ?
- Y a-t-il des postes manquants par rapport à la simulation ?
- Y a-t-il des postes supplémentaires non prévus ?
- Quelle est la différence totale en € et en % ?
`
		: `
💡 PAS DE SIMULATION : Base ton analyse sur les prix du marché actuels pour le secteur "${category}".
`
}

${
	historyText
		? `
💬 CONTEXTE DE LA CONVERSATION :
${historyText}
`
		: ""
}

---

FORMAT DE RÉPONSE OBLIGATOIRE (JSON strict) :

{
  "extraction": {
    "entreprise": "Nom de l'entreprise",
    "siret": "12345678900012",
    "adresse": "Adresse complète",
    "email": "contact@entreprise.fr",
    "telephone": "0123456789",
    "total_ttc": 1500.00,
    "total_ht": 1250.00,
    "tva": 250.00,
    "taux_tva": 20,
    "date_devis": "2024-01-15",
    "numero_devis": "DEV-2024-001",
    "validite": "30 jours",
    "insurance": "Assurance décennale Allianz n°123456 - Valide jusqu'au 31/12/2025",
    "postes": [
      {
        "label": "Description du poste",
        "quantite": 2,
        "unite": "unité",
        "prix_unitaire_ht": 500.00,
        "total_ht": 1000.00,
        "tva": 200.00,
        "total_ttc": 1200.00
      }
    ],
    "conditions_paiement": "30% à la commande, 70% à la livraison",
    "delai_execution": "4 semaines",
    "garanties": "Garantie décennale + garantie fabricant 5 ans"
  },
  "legalAudit": {
    "siretValid": true,
    "siretMessage": "SIRET vérifié et valide" ou "SIRET non trouvé ou invalide",
    "insuranceMention": true,
    "missingLegalFields": [
      "Délai de rétractation non mentionné",
      "Conditions générales de vente absentes"
    ],
    "conformite": "✅ Conforme" ou "⚠️ Manques détectés" ou "❌ Non conforme"
  },
  "expertAnalysis": {
    "globalScore": 85,
    "materialQuality": "Haut de gamme" ou "Standard" ou "Entrée de gamme" ou "Non identifiable",
    "priceFeeling": "Très compétitif" ou "Correct" ou "Élevé" ou "Excessif",
    "visualSummary": "En 2-3 phrases : résumé de ce que tu vois..."
    ${
			simulation
				? `
    "comparisonWithSimulation": {
      "totalDiff": 150.00,
      "totalDiffPercent": 12,
      "verdict": "✅ Prix cohérent avec simulation" ou "⚠️ Écart significatif" ou "❌ Prix hors fourchette",
      "itemsComparison": [
        {
          "item": "Fenêtre PVC double vitrage",
          "simulated_min": 450,
          "simulated_max": 550,
          "actual": 500,
          "verdict": "✅ Dans la fourchette" ou "⚠️ Au-dessus" ou "❌ Hors fourchette"
        }
      ],
      "missingInQuote": ["Dépose ancienne fenêtre", "Gestion des déchets"],
      "extraInQuote": ["Garantie décennale étendue 12 ans"]
    },
    `
				: ""
		}
    "missingItems": [
      "Frais de déplacement non mentionnés",
      "Gestion des déchets non incluse"
    ],
    "redFlags": [
      "Pas de détail sur la main d'œuvre",
      "Assurance décennale non mentionnée"
    ],
    "strengths": [
      "Matériaux certifiés NF",
      "Garantie étendue 10 ans",
      "Devis très détaillé"
    ]
  },
  "expertVerdict": "Ce devis est globalement correct avec un bon rapport qualité/prix. Attention toutefois à l'absence de mention sur les frais de déplacement et la gestion des déchets. Je recommande de demander ces précisions avant signature."
}

---

${getCategorySpecificGuidelines(category)}

RÈGLES CRITIQUES :
- Extrais TOUTES les infos même partielles
- Si une donnée est absente, mets "Non renseigné" ou null
- Sois précis sur les montants (2 décimales)
- Dans expertVerdict, sois concret et actionnable
- ${simulation ? "La comparaison avec simulation est OBLIGATOIRE" : "Base-toi sur les prix du marché"}
`;
}
