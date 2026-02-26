import type { AIContext, SimulationAnalysis } from "@deviscope/shared";
import { workTypePricing } from "../helpers/getWorkTypes";
import type {
	AnalyzeProjectResult,
	ProjectClassification,
} from "../simulation/analyzeProjectContext";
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

function deriveWorkTypes(classification: ProjectClassification): string[] {
	return classification.activeWorkTypes
		.filter((wt) => wt.confidence >= 0.35)
		.sort((a, b) => b.confidence - a.confidence)
		.map((wt) => wt.workType);
}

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

function resolveTvaRate(
	workTypes: string[],
	repartition: { type: string; pourcentage: number }[],
	category: string,
): number {
	if (!workTypes.length) return category === "building" ? 0.1 : 0.2;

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
): SimulationAnalysis.Result {
	const chiffrage = result.chiffrage || {};

	const workTypes = deriveWorkTypes(classification);

	const repartition = classification.activeWorkTypes.map((wt) => ({
		type: wt.workType,
		pourcentage: wt.pourcentage,
	}));

	const hasRepartition =
		repartition.length > 0 && repartition.some((r) => r.pourcentage > 0);

	// ─────────────────────────────────────────────
	// 1. Normalisation des détails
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
	// 3. TVA pondérée
	// ─────────────────────────────────────────────
	const tauxFinal = resolveTvaRate(workTypes, repartition, context.category);
	let tvaCalculee = totalHtCalcule * tauxFinal;
	let totalTtcCalcule = totalHtCalcule + tvaCalculee;

	// ─────────────────────────────────────────────
	// 4. Correction plancher de prix
	//    Fix : si pas de surface, fallback sur budgetTypique.min directement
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

			let currentMin: number;
			if (surfaceTotale && p.prixM2) {
				// Surface connue → calcul au m²
				currentMin = surfaceTotale * p.prixM2.min;
			} else if (p.budgetTypique?.min) {
				// Pas de surface → fallback sur budget typique minimum
				currentMin = p.budgetTypique.min;
			} else {
				currentMin = 0;
			}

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
	// 5. Fourchette selon niveau de risque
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
	// 6. Aides financières
	// ─────────────────────────────────────────────
	const WORKTYPES_AIDES_PRIORITAIRES = ["menuiserie", "isolation", "facade"];

	const workTypesForAides = workTypes.filter((wt) => {
		if (WORKTYPES_AIDES_PRIORITAIRES.includes(wt)) return true;
		return (repartition.find((r) => r.type === wt)?.pourcentage ?? 0) > 20;
	});

	const aidesFinancieres: SimulationAnalysis.AideFinanciere[] =
		workTypesForAides
			.flatMap((wt) => aidesParWorkType[wt] ?? [])
			.filter(
				(aide, index, self) =>
					self.findIndex((a) => a.nom === aide.nom) === index,
			);

	// ─────────────────────────────────────────────
	// 7. Fiabilité — Fix : indice + niveauRisque préservés
	// ─────────────────────────────────────────────
	const facteursLimitants = [
		...(result.fiabiliteEstimation?.facteursLimitants || []),
	];

	const totalFournitures = detailsGeneraux.reduce(
		(sum: number, d: any) => sum + d.fournitures,
		0,
	);
	const ratioFournitures =
		totalHtCalcule > 0 ? totalFournitures / totalHtCalcule : 0;

	if (ratioFournitures === 0 && totalHtCalcule > 0) {
		facteursLimitants.push("Fournitures non chiffrées");
	}

	if (correctionPricingApplied) {
		facteursLimitants.push(
			"Prix initial sous le seuil minimum du marché (corrigé automatiquement)",
		);
	}

	if (!result.scenariosDecouverte?.length) {
		facteursLimitants.push("Aucun scénario de découverte renseigné");
	}

	if (classification.confidence < 0.5) {
		facteursLimitants.push("Classification projet incertaine");
	}

	// Dédoublonnage — GPT peut répéter ce qu'on ajoute
	const facteursLimitantsUniques = [...new Set(facteursLimitants)].filter(
		(f) =>
			// Si des scénarios de découverte couvrent déjà les risques,
			// ne pas afficher de facteur "aucun risque caché" contradictoire
			!(
				(result.scenariosDecouverte?.length ?? 0) > 0 &&
				f.toLowerCase().includes("risque")
			),
	);

	// ─────────────────────────────────────────────
	// 8. Retour normalisé
	// ─────────────────────────────────────────────
	return {
		data: {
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
				indice: result.fiabiliteEstimation?.indice ?? null,
				niveauRisque: niveauRisque,
				facteursLimitants: facteursLimitantsUniques,
			},
		},
		metadata: {
			generatedAt: new Date().toISOString(),
			fullPrompt,
			visualAnalysisUsed: !!visualAnalysis,
			correctionPricingApplied,
			version: "2.2",
		},
	};
}
