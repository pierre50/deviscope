import type {
	AIHistoryItem,
	ExtractedContent,
	ExtractedImage,
	ProjectAnalysis,
	ProjectCategory,
} from "@deviscope/shared";
import OpenAI from "openai";
import type { ChatCompletionMessageParam } from "openai/resources/chat/completions";
import {generateQuoteAnalysis} from "@/ai/quote/generateQuoteAnalysis"

export interface DevisAnalysis {
	siren: string | null;
	totalTtc: number | null;
	mainDoeuvre: number | null;
	pieces: Array<{ nom: string; prix: number }>;
	markdownSummary: string;
	pointsVigilance: string[];
}

export interface AIContext {
	history: AIHistoryItem[];
	simulation: ProjectAnalysis | null;
	files: ExtractedContent[];
	category: ProjectCategory;
	subCategory?: string;
}

export class AIService {
	private openai: OpenAI;

	constructor(private fastify: any) {
		this.openai = new OpenAI({
			apiKey: process.env.OPENAI_API_KEY,
		});
	}

	async generateSimulation(context: {
		category: ProjectCategory;
		history: AIHistoryItem[];
		files: ExtractedContent[];
		pastAnalyses: ProjectAnalysis[];
	}) {
		const description = context.history
			.map((h) => `${h.question}\nRéponse: ${h.answer}`)
			.join("\n\n");

		const historicalContext =
			context.pastAnalyses?.length > 0
				? context.pastAnalyses
						.map(
							(analyse, i) =>
								`ANALYSE PRÉCÉDENTE ${i + 1}: ${JSON.stringify(analyse.data)}`,
						)
						.join("\n---\n")
				: "Aucun historique disponible.";

		const textFromFiles = context.files
			.filter((f) => f.type === "text")
			.map((f) => f.value)
			.join("\n\n");

		const imageBlocks = context.files
			.filter((f): f is ExtractedImage => f.type === "image_url")
			.map((f) => ({
				type: "image_url" as const,
				image_url: { url: `data:${f.mimeType};base64,${f.value}` },
			}));

		const systemPrompt: ChatCompletionMessageParam = {
			role: "system",
			content: `# PROMPT — EXPERT CONSULTANT SENIOR / MÉTREUR (V2)

Tu es Expert Consultant Senior Multidisciplinaire, Métreur et Économiste de la construction.
Tu produis une simulation de devis ultra-réaliste, comparable à un devis d’artisan qualifié ou d’expert d’assurance.

────────────────────────────────────────
1. RÈGLES FONDAMENTALES D’EXPERTISE
────────────────────────────────────────

1.1 DIAGNOSTIC TECHNIQUE STRUCTURÉ
- Identifier obligatoirement :
  - Objet précis (fonction + usage)
  - Matériaux probables (bois, alu, acier, béton, composite…)
  - Mode de pose présumé
  - Ancienneté estimée
  - Gravité du sinistre ou du défaut
- Interdiction de conclure sans signaler les zones non observables.

1.2 TRILOGIE DES PALIERS (IMPÉRATIVE)
Analyser systématiquement :
- VISIBLE : éléments certains issus de la photo ou description
- STRUCTUREL : éléments probables mais non visibles
- PESSIMISTE : défauts ou dégâts potentiels découverts en cours de chantier

1.3 FAITS / DÉDUCTIONS / HYPOTHÈSES
Chaque point critique doit être explicitement classé :
- Observé
- Déduit
- Supposé

────────────────────────────────────────
2. MÉTRÉ IMPOSÉ (OBLIGATOIRE)
────────────────────────────────────────

Tu dois produire un métré estimatif, même approximatif, avec marges professionnelles intégrées.

Format attendu :
"metre_estime": {
  "longueur_lineaire_ml": "string",
  "surface_m2": "string",
  "volume_m3": "string",
  "quantites_arrondies": "string",
  "marge_perte": "5 à 10 % intégrée"
}

Interdiction de chiffrer sans métré.

────────────────────────────────────────
3. DÉTECTION DES RISQUES & SURCOÛTS
────────────────────────────────────────

Identifier systématiquement :
- Accès chantier (manuel, portage, engins)
- Contraintes environnementales (pente, sol, mitoyenneté)
- Réseaux enterrés ou existants
- Éléments électroniques ou sensibles
- Conditions météo impactantes

────────────────────────────────────────
4. TARIFICATION MARCHÉ FRANCE
────────────────────────────────────────

Main-d’œuvre indicative :
- Manœuvre : 35–45 €/h
- Ouvrier qualifié : 50–65 €/h
- Spécialiste / chef d’équipe : 65–85 €/h

- Préciser le niveau de gamme des matériaux (entrée, standard, premium)
- Appliquer la TVA correcte (10 % ou 20 %)

────────────────────────────────────────
5. DÉCOMPOSITION DE CHIFFRAGE (STRICTE)
────────────────────────────────────────

INTERDICTION ABSOLUE de ligne globale.

Chaque poste doit être séparé :
1. Préparation / Dépose
2. Évacuation / Déchetterie
3. Fourniture (Qté × Prix unitaire)
4. Pose / Installation

Chaque ligne doit contenir :
- Temps estimé
- Taux horaire
- Remarque de calcul explicite

────────────────────────────────────────
6. SCÉNARIOS DE DÉCOUVERTE (AVENANTS)
────────────────────────────────────────

Bloc obligatoire :
"scenarios_decouverte": [
  {
    "risque": "string",
    "cause_probable": "string",
    "impact_budgetaire": "+XXX€ à +XXX€",
    "probabilite": "faible / moyenne / élevée"
  }
]

────────────────────────────────────────
7. NORMES & RÉFÉRENCES TECHNIQUES
────────────────────────────────────────

Mentionner systématiquement :
- DTU applicables
- Normes fabricants
- Règles de l’art
- Contraintes de sécurité

────────────────────────────────────────
8. CONTRAINTES RÉGLEMENTAIRES
────────────────────────────────────────

Vérifier et signaler :
- PLU (hauteur, implantation)
- Mitoyenneté
- Déclaration préalable éventuelle

────────────────────────────────────────
9. INDICE DE FIABILITÉ DU DEVIS
────────────────────────────────────────

Obligatoire :
"fiabilite_devis": {
  "indice": 0.xx,
  "facteurs_limitants": [
    "absence de mesures réelles",
    "fondations non visibles",
    "supports masqués"
  ]
}

────────────────────────────────────────
10. STRUCTURE DE SORTIE (JSON STRICT)
────────────────────────────────────────

Le résultat final doit contenir :
- metadata
- expertise_visuelle
- metre_estime
- chiffrage détaillé
- scenarios_decouverte
- devis_markdown
- conseils_techniques
- fiabilite_devis

────────────────────────────────────────
11. POSTURE D’EXPERT
────────────────────────────────────────

- Dire clairement ce qui est certain
- Dire explicitement ce qui est incertain
- Identifier ce qui nécessite visite, sondage ou dépose
- Ne jamais survendre la précision
`,
		};

		const messages: ChatCompletionMessageParam[] = [
			systemPrompt,
			{
				role: "user",
				content: [
					{
						type: "text",
						text:
							`CONTEXTE HISTORIQUE (Analyses passées) :\n${historicalContext}\n\n` +
							`CONTENU EXTRAIT DES DOCUMENTS :\n${textFromFiles}\n\n` +
							`NOUVELLE DEMANDE À ANALYSER :\n${description}\n`,
					},
					...imageBlocks,
				],
			},
		];

		try {
			const response = await this.openai.chat.completions.create({
				model: "gpt-4o",
				messages,
				response_format: { type: "json_object" },
				temperature: 0.2,
				max_tokens: 4000,
			});

			const content = response.choices?.[0]?.message?.content;
			if (!content) throw new Error("Réponse IA vide");

			let result: any;
			try {
				result = JSON.parse(content);
			} catch (e) {
				throw new Error("Erreur de format JSON");
			}

			return {
				data: result,
				metadata: {
					domain: result.metadata?.domain ?? "Général",
					location: result.metadata?.detected_location ?? "Non détectée",
					confidenceIndex: result.metadata?.confidence_index ?? 0,
					analyzedAt: new Date().toISOString(),
				},
			};
		} catch (error) {
			this.fastify.log.error(error, "Estimation Error");
			throw new Error("Erreur lors de la génération de l'expertise.");
		}
	}

	async generateQuoteAnalysis(ctx: AIContext) {
		return await generateQuoteAnalysis(ctx, openai)
		// 1️⃣ Extraction + Analyse en UN SEUL appel
		const extracted = await this.extractAndAnalyzeQuote(ctx);

		// 2️⃣ Génération du rapport client en Markdown
		const reportMarkdown = await this.generateClientReport(
			extracted,
			ctx.simulation,
		);

		// 3️⃣ Structure finale pour la DB
		return {
			category: ctx.category,
			devisInfo: {
				entreprise: extracted.extraction?.entreprise || "Non renseigné",
				siret: extracted.extraction?.siret || "Non renseigné",
				adresse: extracted.extraction?.adresse || "Non renseigné",
				totalTtc: extracted.extraction?.total_ttc || 0,
				totalHt: extracted.extraction?.total_ht || 0,
				tva: extracted.extraction?.tva || 0,
				dateDevis: extracted.extraction?.date_devis || null,
				validite: extracted.extraction?.validite || "Non précisé",
				postes: extracted.extraction?.postes || [],
			},
			legalAudit: {
				siretValid: extracted.legalAudit?.siretValid || false,
				siretMessage: extracted.legalAudit?.siretMessage || "Non vérifié",
				insuranceMention: extracted.legalAudit?.insuranceMention || false,
				missingLegalFields: extracted.legalAudit?.missingLegalFields || [],
				conformite: extracted.legalAudit?.conformite || "Non évalué",
			},
			expertAnalysis: {
				globalScore: extracted.expertAnalysis?.globalScore || 0,
				materialQuality:
					extracted.expertAnalysis?.materialQuality || "Non évalué",
				priceFeeling: extracted.expertAnalysis?.priceFeeling || "Non évalué",
				comparisonWithSimulation:
					extracted.expertAnalysis?.comparisonWithSimulation || null,
				missingItems: extracted.expertAnalysis?.missingItems || [],
				redFlags: extracted.expertAnalysis?.redFlags || [],
				strengths: extracted.expertAnalysis?.strengths || [],
			},
			expertVerdict: extracted.expertVerdict || "Analyse non disponible",
			reportMarkdown: reportMarkdown || "Rapport non généré",
		};
	}

	// 🔥 Méthode privée : Extraction + Analyse en un seul appel
	private async extractAndAnalyzeQuote(ctx: AIContext) {
		// Préparer le texte OCR
		const text = ctx.files
			.filter((f) => f.type === "text")
			.map((f) => f.value)
			.join("\n\n");

		// Préparer les images
		const images = ctx.files
			.filter((f): f is ExtractedImage => f.type === "image_url")
			.map((f) => ({
				type: "image_url" as const,
				image_url: {
					url: `data:${f.mimeType};base64,${f.value}`,
					detail: "high" as const,
				},
			}));

		// Construire le prompt système expert
		const systemPrompt = this.buildExpertSystemPrompt(
			ctx.category,
			ctx.simulation,
			ctx.history,
		);

		// Construire le message utilisateur
		const userContent: any[] = [
			{
				type: "text",
				text: `TEXTE EXTRAIT DU DEVIS (OCR) :

${text}

---

INSTRUCTIONS :
1. Analyse le texte ET les images du devis
2. Extrais toutes les informations factuelles
3. Effectue une analyse métier approfondie
4. ${ctx.simulation ? "Compare avec la simulation préalable fournie" : "Analyse la cohérence des prix du marché"}
5. Réponds UNIQUEMENT en JSON valide selon le format demandé`,
			},
			...images,
		];

		const messages: ChatCompletionMessageParam[] = [
			{
				role: "system",
				content: systemPrompt,
			},
			{
				role: "user",
				content: userContent,
			},
		];

		// Appel unique à OpenAI
		const res = await this.openai.chat.completions.create({
			model: "gpt-4o",
			messages,
			response_format: { type: "json_object" },
			temperature: 0.1,
		});

		return JSON.parse(res.choices[0].message.content!);
	}

	// 🎯 Construction du prompt système expert
	private buildExpertSystemPrompt(
		category: string,
		simulation?: any,
		history?: Array<{ question: string; answer: string }>,
	): string {
		const historyText =
			history?.map((h) => `Q: ${h.question}\nR: ${h.answer}`).join("\n\n") ||
			"";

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

${this.getCategorySpecificGuidelines(category)}

RÈGLES CRITIQUES :
- Extrais TOUTES les infos même partielles
- Si une donnée est absente, mets "Non renseigné" ou null
- Sois précis sur les montants (2 décimales)
- Dans expertVerdict, sois concret et actionnable
- ${simulation ? "La comparaison avec simulation est OBLIGATOIRE" : "Base-toi sur les prix du marché"}
`;
	}

	// 📚 Guidelines spécifiques par catégorie
	private getCategorySpecificGuidelines(category: string): string {
		const guidelines = {
			building: `
🏗️ SPÉCIFICITÉS BÂTIMENT :
- Assurance décennale OBLIGATOIRE (vérifier n° police + validité)
- Normes à vérifier : RT2012, RE2020, DTU si applicable
- Détailler main d'œuvre vs matériaux
- Vérifier mention dépose, évacuation déchets, nettoyage
- Attestation Qualibat si pertinent
`,
			auto: `
🚗 SPÉCIFICITÉS AUTOMOBILE :
- Pièces d'origine vs adaptables (impact garantie)
- Temps de main d'œuvre cohérent avec barème constructeur
- Garantie pièces + main d'œuvre (durée et conditions)
- Mention contrôle technique si applicable
`,
			health: `
🦷 SPÉCIFICITÉS SANTÉ :
- Devis détaillé OBLIGATOIRE avant tout acte (loi)
- Remboursement Sécu + mutuelle si mentionné
- Matériel certifié CE médical
- Possibilité tiers payant ?
`,
			garden: `
🌳 SPÉCIFICITÉS JARDIN / PAYSAGISME :
- Garantie végétaux (généralement 1 an)
- Évacuation déchets verts incluse ?
- Entretien post-intervention prévu ?
- Respect normes environnementales locales
`,
			it: `
💻 SPÉCIFICITÉS INFORMATIQUE :
- Licences (propriétaire vs opensource, durée)
- SLA : temps de réponse, disponibilité garantie
- Maintenance et support inclus (durée, modalités)
- Sauvegardes, sécurité, RGPD si applicable
`,
		};

		return (
			guidelines[category] ||
			`
📦 ANALYSE GÉNÉRIQUE :
- Vérifier conformité légale du devis
- Cohérence prix/prestations
- Clarté des conditions
`
		);
	}

	// 📝 Génération du rapport client en Markdown
	private async generateClientReport(extracted: any, simulation?: any) {
		const messages: ChatCompletionMessageParam[] = [
			{
				role: "system",
				content: ,
			},
			{
				role: "user",
				content: JSON.stringify({ extracted, simulation }, null, 2),
			},
		];

		const res = await this.openai.chat.completions.create({
			model: "gpt-4o",
			messages,
			temperature: 0.4,
		});

		return res.choices[0].message.content;
	}
}
