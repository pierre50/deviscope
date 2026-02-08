import type { ProjectAnalysis } from "@deviscope/shared";
import type { FastifyInstance } from "fastify";
import { ProjectService } from "../project.service";
import { getQueue } from "./jobQueue";

const USE_FAKE = false;
const FAKE_SIMULATION = {
	id: "0c57480c-5bf7-4c13-a915-cbddf702a8e5",
	data: {
		entete: {
			titreMetier: "Expert Rénovation Intérieure",
			syntheseProjet:
				"Rénovation d'une pièce intérieure avec traitement d'humidité",
			localisationStylisee: "La Haye-Pesnel (50320), Normandie",
		},
		chiffrage: {
			tva: 38.5,
			detailsGeneraux: [
				{
					item: "Dépose de la moquette existante",
					totalHt: "110 €",
					quantite: "7.5 m²",
					remarque: "Évacuation incluse, déchetterie à 15 km",
					fournitures: "0 €",
					tauxHoraire: "55 €/h",
					tempsEstime: "2h",
					estimationPaliers: "110 €",
				},
				{
					item: "Traitement de l'humidité et réparation du mur",
					totalHt: "375 €",
					quantite: "7.5 m²",
					remarque: "Inclut le traitement et la réparation",
					fournitures: "Produits anti-humidité et enduit",
					tauxHoraire: "55 €/h",
					tempsEstime: "5h",
					estimationPaliers: "375 €",
				},
				{
					item: "Peinture murale",
					totalHt: "215 €",
					quantite: "7.5 m²",
					remarque: "Deux couches de peinture",
					fournitures: "Peinture acrylique 50 €",
					tauxHoraire: "55 €/h",
					tempsEstime: "3h",
					estimationPaliers: "215 €",
				},
			],
			totalHtProbable: 700,
			totalTtcProbable: 738.5,
			fourchetteEstimation: {
				max: 850,
				min: 650,
			},
		},
		fiabilite: {
			indice: 0.7,
			facteursLimitants: [
				"Pas de visite sur place",
				"Source d'humidité non identifiée",
			],
		},
		metreEstime: {
			volumeM3: "18.75 ± 1.5",
			surfaceM2: "7.5 ± 0.5",
			lineaireMl: "0",
		},
		devisMarkdown:
			"# Rapport complet\n\n## Détails du projet\n- **Localisation** : La Haye-Pesnel (50320), Normandie\n- **Surface** : 7.5 m²\n- **État actuel** : Traces d'humidité et décoloration\n\n## Chiffrage\n- **Dépose moquette** : 110 € HT\n- **Traitement humidité** : 375 € HT\n- **Peinture** : 215 € HT\n\n## Total estimé\n- **Total HT** : 700 €\n- **TVA (5.5%)** : 38.5 €\n- **Total TTC** : 738.5 €\n\n## Scénarios de découverte\n- **Humidité** : +500 € à +1500 €\n- **Isolation** : +300 € à +800 €\n\n## Conseils\n- Vérifier la source de l'humidité\n- Inspecter l'isolation",
		expertiseVisuelle:
			"La pièce présente des traces d'humidité et une décoloration sur les murs en plâtre. Le plafond est en bois et le sol est recouvert de moquette. L'accès est facile au rez-de-chaussée.",
		conseilsTechniques: [
			"Vérifier la source de l'humidité avant de commencer les travaux.",
			"Considérer une inspection de l'isolation pour éviter des problèmes futurs.",
		],
		scenariosDecouverte: [
			{
				impact: "+500 € à +1500 €",
				risque:
					"Source d'humidité non identifiée nécessitant une intervention plus lourde",
				probabilite: "élevée",
			},
			{
				impact: "+300 € à +800 €",
				risque: "Isolation dégradée derrière le mur",
				probabilite: "moyenne",
			},
		],
	},
	metadata: {
		domain: "building",
		location: "50320",
		analyzedAt: "2026-01-26T12:54:14.165Z",
		confidenceIndex: 0.7,
	},
	createdAt: "2026-01-26T12:54:14.439168+00:00",
	type: "simulation",
	rawAnalysis: {
		fullSimulation: {
			entete: {
				titreMetier: "Expert Rénovation Intérieure",
				syntheseProjet:
					"Rénovation d'une pièce intérieure avec traitement d'humidité",
				localisationStylisee: "La Haye-Pesnel (50320), Normandie",
			},
			chiffrage: {
				tva: 38.5,
				detailsGeneraux: [
					{
						item: "Dépose de la moquette existante",
						quantite: "7.5 m²",
						remarque: "Évacuation incluse, déchetterie à 15 km",
						totalHt: "110 €",
						fournitures: "0 €",
						tauxHoraire: "55 €/h",
						tempsEstime: "2h",
					},
					{
						item: "Traitement de l'humidité et réparation du mur",
						quantite: "7.5 m²",
						remarque: "Inclut le traitement et la réparation",
						totalHt: "375 €",
						fournitures: "Produits anti-humidité et enduit",
						tauxHoraire: "55 €/h",
						tempsEstime: "5h",
					},
					{
						item: "Peinture murale",
						quantite: "7.5 m²",
						remarque: "Deux couches de peinture",
						totalHt: "215 €",
						fournitures: "Peinture acrylique 50 €",
						tauxHoraire: "55 €/h",
						tempsEstime: "3h",
					},
				],
				totalHtProbable: 700,
				totalTtcProbable: 738.5,
				fourchetteEstimation: {
					max: 850,
					min: 650,
				},
			},
			metreEstime: {
				volumeM3: "18.75 ± 1.5",
				surfaceM2: "7.5 ± 0.5",
				lineaireMl: "0",
			},
			devisMarkdown:
				"# Rapport complet\n\n## Détails du projet\n- **Localisation** : La Haye-Pesnel (50320), Normandie\n- **Surface** : 7.5 m²\n- **État actuel** : Traces d'humidité et décoloration\n\n## Chiffrage\n- **Dépose moquette** : 110 € HT\n- **Traitement humidité** : 375 € HT\n- **Peinture** : 215 € HT\n\n## Total estimé\n- **Total HT** : 700 €\n- **TVA (5.5%)** : 38.5 €\n- **Total TTC** : 738.5 €\n\n## Scénarios de découverte\n- **Humidité** : +500 € à +1500 €\n- **Isolation** : +300 € à +800 €\n\n## Conseils\n- Vérifier la source de l'humidité\n- Inspecter l'isolation",
			fiabiliteDevis: {
				indice: 0.7,
				facteursLimitants: [
					"Pas de visite sur place",
					"Source d'humidité non identifiée",
				],
			},
			expertiseVisuelle:
				"La pièce présente des traces d'humidité et une décoloration sur les murs en plâtre. Le plafond est en bois et le sol est recouvert de moquette. L'accès est facile au rez-de-chaussée.",
			conseilsTechniques: [
				"Vérifier la source de l'humidité avant de commencer les travaux.",
				"Considérer une inspection de l'isolation pour éviter des problèmes futurs.",
			],
			scenariosDecouverte: [
				{
					impact: "+500 € à +1500 €",
					risque:
						"Source d'humidité non identifiée nécessitant une intervention plus lourde",
					probabilite: "élevée",
				},
				{
					impact: "+300 € à +800 €",
					risque: "Isolation dégradée derrière le mur",
					probabilite: "moyenne",
				},
			],
		},
		visualAnalysis: {
			confidenceVisual: 0.9,
			environmentalContext: {
				accessibility: "Facile - accès direct au sol",
				locationType: "Intérieur - Chambre ou pièce de vie",
				weatherExposure: "Non exposé (intérieur)",
			},
			technicalObservations: {
				materials: ["Plâtre", "Bois (plafond)", "Moquette"],
				currentState: "État dégradé avec traces d'humidité",
				defectsVisible: [
					"Taches d'humidité importantes sur le mur",
					"Décoloration du mur",
				],
				accessConstraints: ["Accès facile au rez-de-chaussée"],
				dimensionsEstimated: {
					width: "2.5m ± 0.2m",
					height: "2.5m ± 0.2m",
					length: "3.0m ± 0.3m",
					surface: "~7.5 m²",
				},
			},
			notVisibleButCritical: [
				"Source de l'humidité",
				"État de l'isolation derrière le mur",
				"Câblage électrique existant",
			],
		},
	},
};
const FAKE_QUOTE_ANALYSIS = {
	id: "98ffe31a-461c-4b44-925a-243728927b1e",
	data: {
		category: "other",
		chiffrage: {
			detailsGeneraux: [
				{
					item: "FOURNITURE ET POSE GARANTIE 15 ANS",
					remarque: "—",
					estimationPaliers: "2 770,88 €",
				},
				{
					item: "FORFAIT Métré",
					remarque: "—",
					estimationPaliers: "126,6 €",
				},
				{
					item: "FORFAIT POSE",
					remarque: "—",
					estimationPaliers: "474,75 €",
				},
			],
			totalTtcProbable: 3372.23,
			fourchetteEstimation: {
				max: 3372.23,
				min: 3372.23,
			},
		},
		devisInfo: {
			tva: 175.8,
			email: "catherinelaurent.lbg@gmail.com",
			siret: "40291540900021",
			postes: [
				{
					tva: 144.45,
					label: "FOURNITURE ET POSE GARANTIE 15 ANS",
					unite: "unité",
					quantite: 1,
					totalHt: 2626.43,
					totalTtc: 2770.88,
					prixUnitaireHt: 2626.43,
				},
				{
					tva: 6.6,
					label: "FORFAIT Métré",
					unite: "unité",
					quantite: 1,
					totalHt: 120,
					totalTtc: 126.6,
					prixUnitaireHt: 120,
				},
				{
					tva: 24.75,
					label: "FORFAIT POSE",
					unite: "unité",
					quantite: 1,
					totalHt: 450,
					totalTtc: 474.75,
					prixUnitaireHt: 450,
				},
			],
			adresse: "9 route du prieuré 76280 VERGETOT",
			tauxTva: 5.5,
			totalHt: 3196.43,
			totalTtc: 3372.23,
			validite: "Non renseigné",
			dateDevis: "2026-01-20",
			garanties: "Garantie 15 ans sur fourniture et pose",
			telephone: "0235107649",
			entreprise: "SOCIETE LBG Coté pose Saint Lô",
			numeroDevis: "02708",
			delaiExecution: "12 Semaines après Métré et réception d'acompte",
			conditionsPaiement:
				"40% d'acompte, 55% à la livraison, 5% à la fin du chantier",
		},
		legalAudit: {
			address: "76280 VERGETOT",
			conformite: "⚠️ Manques détectés",
			siretValid: true,
			companyName: "RENOFA POSE",
			activityCode: "43.32A",
			creationDate: "1995-11-06",
			siretMessage: "✅ SIRET vérifié - RENOFA POSE (Actif)",
			insuranceMention: true,
			missingLegalFields: ["Délai de rétractation non mentionné"],
		},
		devisMarkdown:
			"# 📋 Analyse de votre devis\n\n## ℹ️ Informations générales\n- **Entreprise** : SOCIETE LBG Coté pose Saint Lô ✅ Vérifié\n- **SIRET** : 40291540900021 - ✅ SIRET vérifié - RENOFA POSE (Actif)\n- **Montant total** : 3372.23 € TTC (3196.43 € HT)\n- **Validité** : Non renseigné\n\n### 🏢 Informations entreprise (INSEE)\n- **Nom officiel** : RENOFA POSE\n- **Adresse** : 76280 VERGETOT\n- **Code NAF** : 43.32A\n- **Date de création** : 11/6/1995\n- **Statut** : ✅ Active\n\n## 🔍 Notre analyse détaillée\n\n### 💰 Analyse tarifaire\nAnalyse basée sur les prix du marché actuel pour ce type de prestation.\n\n**Note globale : 85/100**\n\n### ✅ Points forts\n- Matériaux certifiés NF\n- Garantie étendue 15 ans\n- Devis très détaillé\n\n### ⚠️ Points d'attention\n- Pas de détail sur la main d'œuvre\n\n### 📝 Éléments manquants ou à clarifier\n- Frais de déplacement non mentionnés\n\n### ⚖️ Conformité légale\n**Statut** : ⚠️ Manques détectés\n\n**Champs manquants** :\n- Délai de rétractation non mentionné\n\n## 🎯 Notre verdict\n\nCe devis est globalement correct avec un bon rapport qualité/prix. Attention toutefois à l'absence de mention sur les frais de déplacement. Je recommande de demander ces précisions avant signature.\n\n---\n\n💡 **Nos recommandations** :\n1. Vérifiez les détails avec l'entreprise avant signature\n\n---\n*Analyse générée automatiquement - Vérifiez toujours les détails avec l'entreprise*",
		expertVerdict:
			"Ce devis est globalement correct avec un bon rapport qualité/prix. Attention toutefois à l'absence de mention sur les frais de déplacement. Je recommande de demander ces précisions avant signature.",
		expertAnalysis: {
			advices: [],
			redFlags: ["Pas de détail sur la main d'œuvre"],
			strengths: [
				"Matériaux certifiés NF",
				"Garantie étendue 15 ans",
				"Devis très détaillé",
			],
			priceRange: null,
			globalScore: 85,
			missingItems: ["Frais de déplacement non mentionnés"],
			priceFeeling: "Correct",
			visualSummary:
				"Le devis propose une fourniture et pose de menuiseries PVC de haute qualité avec des garanties étendues. Les détails techniques sont bien spécifiés.",
			materialQuality: "Haut de gamme",
			comparisonWithSimulation: null,
		},
		reportMarkdown:
			"# 📋 Analyse de votre devis\n\n## ℹ️ Informations générales\n- **Entreprise** : SOCIETE LBG Coté pose Saint Lô ✅ Vérifié\n- **SIRET** : 40291540900021 - ✅ SIRET vérifié - RENOFA POSE (Actif)\n- **Montant total** : 3372.23 € TTC (3196.43 € HT)\n- **Validité** : Non renseigné\n\n### 🏢 Informations entreprise (INSEE)\n- **Nom officiel** : RENOFA POSE\n- **Adresse** : 76280 VERGETOT\n- **Code NAF** : 43.32A\n- **Date de création** : 11/6/1995\n- **Statut** : ✅ Active\n\n## 🔍 Notre analyse détaillée\n\n### 💰 Analyse tarifaire\nAnalyse basée sur les prix du marché actuel pour ce type de prestation.\n\n**Note globale : 85/100**\n\n### ✅ Points forts\n- Matériaux certifiés NF\n- Garantie étendue 15 ans\n- Devis très détaillé\n\n### ⚠️ Points d'attention\n- Pas de détail sur la main d'œuvre\n\n### 📝 Éléments manquants ou à clarifier\n- Frais de déplacement non mentionnés\n\n### ⚖️ Conformité légale\n**Statut** : ⚠️ Manques détectés\n\n**Champs manquants** :\n- Délai de rétractation non mentionné\n\n## 🎯 Notre verdict\n\nCe devis est globalement correct avec un bon rapport qualité/prix. Attention toutefois à l'absence de mention sur les frais de déplacement. Je recommande de demander ces précisions avant signature.\n\n---\n\n💡 **Nos recommandations** :\n1. Vérifiez les détails avec l'entreprise avant signature\n\n---\n*Analyse générée automatiquement - Vérifiez toujours les détails avec l'entreprise*",
		expertiseVisuelle:
			"Le devis propose une fourniture et pose de menuiseries PVC de haute qualité avec des garanties étendues. Les détails techniques sont bien spécifiés.",
		conseilsTechniques: [],
	},
	metadata: {
		domain: "other",
		location: "Non renseigné",
		analyzedAt: "2026-01-26T20:05:32.981Z",
		confidenceIndex: 0.9,
	},
	createdAt: "2026-01-26T20:05:33.226907+00:00",
	type: "quote_analysis",
	groupId: "920d4577-0fb2-4792-b2f2-33c2f2ea9f6c",
	rawAnalysis: {
		devisInfo: {
			tva: 175.8,
			email: "catherinelaurent.lbg@gmail.com",
			siret: "40291540900021",
			postes: [
				{
					tva: 144.45,
					label: "FOURNITURE ET POSE GARANTIE 15 ANS",
					unite: "unité",
					quantite: 1,
					totalHt: 2626.43,
					totalTtc: 2770.88,
					prixUnitaireHt: 2626.43,
				},
				{
					tva: 6.6,
					label: "FORFAIT Métré",
					unite: "unité",
					quantite: 1,
					totalHt: 120,
					totalTtc: 126.6,
					prixUnitaireHt: 120,
				},
				{
					tva: 24.75,
					label: "FORFAIT POSE",
					unite: "unité",
					quantite: 1,
					totalHt: 450,
					totalTtc: 474.75,
					prixUnitaireHt: 450,
				},
			],
			adresse: "9 route du prieuré 76280 VERGETOT",
			tauxTva: 5.5,
			totalHt: 3196.43,
			totalTtc: 3372.23,
			validite: "Non renseigné",
			dateDevis: "2026-01-20",
			garanties: "Garantie 15 ans sur fourniture et pose",
			telephone: "0235107649",
			entreprise: "SOCIETE LBG Coté pose Saint Lô",
			numeroDevis: "02708",
			delaiExecution: "12 Semaines après Métré et réception d'acompte",
			conditionsPaiement:
				"40% d'acompte, 55% à la livraison, 5% à la fin du chantier",
		},
		legalAudit: {
			address: "76280 VERGETOT",
			conformite: "⚠️ Manques détectés",
			siretValid: true,
			companyName: "RENOFA POSE",
			activityCode: "43.32A",
			creationDate: "1995-11-06",
			siretMessage: "✅ SIRET vérifié - RENOFA POSE (Actif)",
			insuranceMention: true,
			missingLegalFields: ["Délai de rétractation non mentionné"],
		},
		expertVerdict:
			"Ce devis est globalement correct avec un bon rapport qualité/prix. Attention toutefois à l'absence de mention sur les frais de déplacement. Je recommande de demander ces précisions avant signature.",
		expertAnalysis: {
			advices: [],
			redFlags: ["Pas de détail sur la main d'œuvre"],
			strengths: [
				"Matériaux certifiés NF",
				"Garantie étendue 15 ans",
				"Devis très détaillé",
			],
			priceRange: null,
			globalScore: 85,
			missingItems: ["Frais de déplacement non mentionnés"],
			priceFeeling: "Correct",
			visualSummary:
				"Le devis propose une fourniture et pose de menuiseries PVC de haute qualité avec des garanties étendues. Les détails techniques sont bien spécifiés.",
			materialQuality: "Haut de gamme",
			comparisonWithSimulation: null,
		},
	},
};

export async function setupAnalyzeWorker(fastify: FastifyInstance) {
	const analyzeQueue = getQueue();

	analyzeQueue.process(async (job) => {
		const { projectId, userId, chatState, type, category } = job.data;

		const updateProgress = async (
			progress: number,
			status: string = "processing",
			payload?: {
				result?: {
					analysis: ProjectAnalysis;
					autoComparison: ProjectAnalysis | null;
				};
				error?: any;
			},
		) => {
			// ✅ Éviter les updates après completion
			if (job.progress() >= 100) {
				fastify.log.warn(`Job ${job.id} already completed, skipping update`);
				return;
			}

			// ✅ Clamp progress entre 0 et 100
			const safeProgress = Math.max(0, Math.min(progress, 100));

			const updateData: any = { progress: safeProgress, status };
			if (payload?.result) {
				updateData.result = payload.result;
				updateData.error = null;
			}

			if (payload?.error) {
				updateData.error = payload.error;
				updateData.result = null;
			}

			try {
				// ✅ Update DB avec error handling
				const { error: dbError } = await fastify.supabase
					.from("project_jobs")
					.update(updateData)
					.eq("job_id", job.id);

				if (dbError) {
					fastify.log.error(`${dbError} DB update failed for job ${job.id}:`);
				}

				// ✅ Update Bull job
				await job.update({
					...job.data,
					currentStep: status,
				});

				// ✅ Update progress (sauf si déjà 100)
				if (safeProgress < 100) {
					await job.progress(safeProgress);
				}
			} catch (err) {
				fastify.log.error(`${err} Progress update failed for job ${job.id}:`);
			}
		};

		try {
			const projectService = new ProjectService(fastify);

			let result: any;
			if (USE_FAKE && fastify.config.NODE_ENV !== "production") {
				if (type === "simulation") {
					result = {
						analysis: { ...FAKE_SIMULATION, userId, projectId },
						autoComparison: null,
					};
				} else {
					result = {
						analysis: { ...FAKE_QUOTE_ANALYSIS, userId, projectId },
						autoComparison: null,
					};
				}
			} else {
				result = await projectService.analyze(projectId, userId, {
					chatState,
					type,
					category,
					onProgress: (status: string) => updateProgress(50, status),
				});
			}

			await updateProgress(100, "COMPLETED", { result });
			return result;
		} catch (error: any) {
			await updateProgress(100, "ERROR", { error: error.message });
			fastify.log.error(`Job ${job.id} failed:`, error);
			throw error;
		}
	});

	analyzeQueue.on("completed", (job) => {
		fastify.log.info(`✅ Job ${job.id} completed`);
	});

	analyzeQueue.on("failed", (job, err) => {
		fastify.log.error({ err }, `❌ Job ${job.id} failed`);
	});

	fastify.log.info("Analyze worker started");
}
