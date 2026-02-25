import type { AIContext, AideFinanciere } from "@deviscope/shared";
import type {
	AnalyzeProjectResult,
	ProjectClassification,
} from "../simulation/analyzeProjectContext";
import { workTypePricing } from "../simulation/getWorkTypes";
import { aidesParWorkType } from "../simulation/workTypePricing";

// ─────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────

function parseAmount(value: string | number | undefined | null): number {
	if (typeof value === "number") return Number.isNaN(value) ? 0 : value;
	if (!value) return 0;
	const cleaned = value.toString().replace(/[€\s]/g, "").replace(/,/g, ".");
	const parsed = parseFloat(cleaned);
	return Number.isNaN(parsed) ? 0 : parsed;
}

/**
 * Dérive les slugs workType depuis classification.activeWorkTypes
 * Filtre les workTypes avec confidence trop basse (< 0.35)
 */
function deriveWorkTypes(classification: ProjectClassification): string[] {
	return classification.activeWorkTypes
		.filter((wt) => wt.confidence >= 0.35)
		.sort((a, b) => b.confidence - a.confidence)
		.map((wt) => wt.workType);
}

/**
 * Calcule le coefficient de gamme selon standing du projet
 */
function getGammeCoef(
	lineGamme: string | undefined,
	projectStanding: "BAS" | "STANDARD" | "LUXE",
): number {
	if (lineGamme === "bas") return 0.9;
	if (lineGamme === "haut") return 1.35;

	if (projectStanding === "LUXE") return 1.35;
	if (projectStanding === "BAS") return 0.9;
	return 1.0;
}

/**
 * Choisit le taux TVA selon les workTypes actifs
 * Priorité aux workTypes à TVA réduite si présents en majorité
 */
function resolveTvaRate(
	workTypes: string[],
	repartition: { type: string; pourcentage: number }[],
	category: string,
): number {
	if (!workTypes.length) return category === "building" ? 0.1 : 0.2;

	// Si on a une répartition fiable, on calcule un taux pondéré
	if (repartition.length > 0) {
		let totalPct = 0;
		let tvaSum = 0;
		for (const wt of workTypes) {
			const pricing = workTypePricing[wt];
			if (!pricing) continue;
			const pct = repartition.find((r) => r.type === wt)?.pourcentage ?? 0;
			tvaSum += pricing.tva * pct;
			totalPct += pct;
		}
		if (totalPct > 0) return tvaSum / totalPct;
	}

	const firstWorkType = workTypes[0];
	if (firstWorkType && workTypePricing[firstWorkType]) {
		return workTypePricing[firstWorkType].tva;
	}

	return category === "building" ? 0.1 : 0.2;
}

// ─────────────────────────────────────────────
// FONCTION PRINCIPALE
// ─────────────────────────────────────────────

export function normalizeSimulationResult(
	result: any,
	visualAnalysis: AnalyzeProjectResult | null,
	classification: ProjectClassification,
	fullPrompt: { system: string; user: string },
	context: AIContext,
) {
	const chiffrage = result.chiffrage || {};

	// ✅ Fix critique : dériver workTypes depuis classification
	const workTypes = deriveWorkTypes(classification);

	const repartition = classification.activeWorkTypes.map((wt) => ({
		type: wt.workType,
		pourcentage: wt.pourcentage,
	}));

	const hasRepartition =
		repartition.length > 0 && repartition.some((r) => r.pourcentage > 0);

	// ─────────────────────────────────────────────
	// 1. Normalisation des détails — calcul côté code
	//    Le coef gamme tient compte du standing global si la ligne n'a pas de gamme
	// ─────────────────────────────────────────────
	const detailsGeneraux = (chiffrage.detailsGeneraux || []).map((d: any) => {
		const h = parseAmount(d.tempsEstime);
		const taux = parseAmount(d.tauxHoraire);
		const matos = parseAmount(d.fournitures);

		const coefGamme = getGammeCoef(d.gamme, classification.standing);

		const hAjuste = Math.round(h * coefGamme);
		const tauxAjuste = Math.round((taux * coefGamme) / 5) * 5;
		const matosAjuste = Math.round(matos * coefGamme);

		const totalLigneCalcule = hAjuste * tauxAjuste + matosAjuste;

		return {
			item: d.item || d.poste || "Poste non défini",
			quantite: d.quantite || "N/A",
			remarque: d.remarque || "",
			totalHt: totalLigneCalcule,
			fournitures: matosAjuste,
			tauxHoraire: tauxAjuste,
			tempsEstime: hAjuste,
			gamme: d.gamme || "moyen",
		};
	});

	// ─────────────────────────────────────────────
	// 2. Totaux HT
	// ─────────────────────────────────────────────
	let totalHtCalcule = detailsGeneraux.reduce(
		(sum: number, item: any) => sum + item.totalHt,
		0,
	);

	// ─────────────────────────────────────────────
	// 3. TVA pondérée selon répartition workTypes
	// ─────────────────────────────────────────────
	const tauxFinal = resolveTvaRate(workTypes, repartition, context.category);
	let tvaCalculee = totalHtCalcule * tauxFinal;
	let totalTtcCalcule = totalHtCalcule + tvaCalculee;

	// ─────────────────────────────────────────────
	// 4. Correction plancher de prix
	//    Utilise uniquement les workTypes actifs (répartition > 10%)
	//    Pondère le plancher par le standing (BAS = -10%, LUXE = +35%)
	// ─────────────────────────────────────────────
	const surfaceTotale =
		parseFloat(
			result.metreEstime?.items?.find((i: any) =>
				i.label?.toLowerCase().includes("surface"),
			)?.valeur ??
				visualAnalysis?.technicalObservations?.dimensionsEstimated?.surface ??
				"0",
		) || undefined;

	let correctionPricingApplied = false;

	const workTypesForPlancher = hasRepartition
		? workTypes.filter(
				(wt) => (repartition.find((r) => r.type === wt)?.pourcentage ?? 0) > 10,
			)
		: workTypes;

	const standingMultiplier =
		classification.standing === "LUXE"
			? 1.2
			: classification.standing === "BAS"
				? 0.85
				: 1.0;

	const budgetPlancherTtc =
		workTypesForPlancher.reduce((max, wt) => {
			const p = workTypePricing[wt];
			if (!p) return max;
			const currentMin =
				surfaceTotale && p.prixM2
					? surfaceTotale * p.prixM2.min
					: (p.budgetTypique?.min ?? 0);
			return Math.max(max, currentMin);
		}, 0) * standingMultiplier;

	const ratioCorrection =
		budgetPlancherTtc > 0 ? totalTtcCalcule / budgetPlancherTtc : 1;

	if (
		totalTtcCalcule < budgetPlancherTtc &&
		ratioCorrection > 0.4 &&
		ratioCorrection < 1 &&
		classification.intent !== "REPARATION"
	) {
		totalTtcCalcule = budgetPlancherTtc;
		totalHtCalcule = totalTtcCalcule / (1 + tauxFinal);
		tvaCalculee = totalTtcCalcule - totalHtCalcule;
		correctionPricingApplied = true;
	}

	// ─────────────────────────────────────────────
	// 5. Fourchette selon niveau de risque IA
	//    Élargie si isEmergency (urgence = prix majoré)
	//    Élargie si estimatedSize GROS
	// ─────────────────────────────────────────────
	// ─────────────────────────────────────────────
	// 5. Fourchette (Version Corrigée)
	// ─────────────────────────────────────────────
	const niveauRisque = result.fiabiliteEstimation?.niveauRisque || "INCERTAIN";

	const configRisque = {
		STABLE: { min: 0.85, max: 1.15 },
		INCERTAIN: { min: 0.8, max: 1.25 },
		RISQUÉ: { min: 0.7, max: 1.5 },
	};

	const marge =
		configRisque[niveauRisque as keyof typeof configRisque] ??
		configRisque["INCERTAIN"];

	const urgenceFacteurMax = classification.isEmergency ? 1.25 : 1.0;
	const grossFacteurMax = classification.estimatedSize === "GROS" ? 1.15 : 1.0;

	const fourchetteEstimation = {
		min: Math.round(totalTtcCalcule * marge.min),

		max: Math.round(
			totalTtcCalcule * marge.max * urgenceFacteurMax * grossFacteurMax,
		),

		remarque: [
			`Niveau de risque : ${niveauRisque.toLowerCase()}.`,
			classification.isEmergency
				? "Contexte d'urgence : les tarifs incluent une mobilisation prioritaire."
				: "",
			classification.estimatedSize === "GROS"
				? "Projet d'envergure : fourchette haute adaptée aux aléas de chantier."
				: "",
		]
			.filter(Boolean)
			.join(" "),
	};

	// ─────────────────────────────────────────────
	// 6. Aides financières — filtrées par répartition
	// ─────────────────────────────────────────────
	const WORKTYPES_AIDES_PRIORITAIRES = ["menuiserie", "isolation", "facade"];

	const workTypesForAides = workTypes.filter((wt) => {
		if (WORKTYPES_AIDES_PRIORITAIRES.includes(wt)) return true;
		return (repartition.find((r) => r.type === wt)?.pourcentage ?? 0) > 20;
	});

	const aidesFinancieres: AideFinanciere[] = workTypesForAides
		.flatMap((wt) => aidesParWorkType[wt] ?? [])
		.filter(
			(aide, index, self) =>
				self.findIndex((a) => a.nom === aide.nom) === index,
		);

	// ─────────────────────────────────────────────
	// 7. Indice de fiabilité hybride — IA + malus code
	// ─────────────────────────────────────────────
	const facteursLimitants = [
		...(result.fiabiliteEstimation?.facteursLimitants || []),
	];

	// Malus : aucune fourniture chiffrée
	const totalFournitures = detailsGeneraux.reduce(
		(sum: number, d: any) => sum + d.fournitures,
		0,
	);
	const ratioFournitures =
		totalHtCalcule > 0 ? totalFournitures / totalHtCalcule : 0;

	if (ratioFournitures === 0 && totalHtCalcule > 0) {
		facteursLimitants.push("Fournitures non chiffrées");
	}

	// Malus : prix initial sous le plancher de marché
	if (correctionPricingApplied) {
		facteursLimitants.push(
			"Prix initial sous le seuil minimum du marché (corrigé automatiquement)",
		);
	}

	// Malus : aucun scénario de découverte
	if (!result.scenariosDecouverte?.length) {
		facteursLimitants.push("Aucun scénario de découverte renseigné");
	}

	// Malus : confidence de classification faible
	if (classification.confidence < 0.5) {
		facteursLimitants.push("Classification projet incertaine");
	}

	// ─────────────────────────────────────────────
	// 9. Retour normalisé — aucune donnée perdue
	// ─────────────────────────────────────────────
	return {
		data: {
			// Classification complète conservée pour le dashboard
			classification: {
				intent: classification.intent,
				standing: classification.standing,
				isEmergency: classification.isEmergency,
				estimatedSize: classification.estimatedSize,
				confidence: classification.confidence,
				commentaire: classification.commentaire,
				activeWorkTypes: classification.activeWorkTypes,
			},
			entete: result.entete,
			aidesFinancieres,
			expertiseVisuelle:
				result.expertiseVisuelle ||
				visualAnalysis?.technicalObservations?.currentState ||
				"",
			conseilsTechniques: result.conseilsTechniques || [],
			scenariosDecouverte: result.scenariosDecouverte || [],
			metreEstime: result.metreEstime || null,
			chiffrage: {
				totalHtProbable: Math.round(totalHtCalcule * 100) / 100,
				tva: Math.round(tvaCalculee * 100) / 100,
				totalTtcProbable: Math.round(totalTtcCalcule),
				tauxTva: tauxFinal,
				fourchetteEstimation,
				detailsGeneraux,
			},
			fiabilite: {
				facteursLimitants,
			},
		},
		metadata: {
			generatedAt: new Date().toISOString(),
			fullPrompt,
			visualAnalysisUsed: !!visualAnalysis,
			correctionPricingApplied,
			version: "2.1",
		},
	};
}
