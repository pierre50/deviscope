import type { SimulationAnalysis } from "@deviscope/shared";
import { aidesParWorkType } from "../helpers/aidesParWorkType";
import { workTypePricing } from "../helpers/getWorkTypes";
import type {
	AnalyzeProjectResult,
	ProjectClassification,
} from "../simulation/openai/analyzeProjectContext";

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
): number {
	if (!workTypes.length) return 0.1;

	const TVA_REDUITE_WORKTYPES = ["chauffage", "isolation", "menuiserie"];
	const TVA_SEUIL_REDUCTION = 50;

	if (repartition.length > 0) {
		let totalPct = 0;
		let tvaSum = 0;
		for (const wt of workTypes) {
			const pricing = workTypePricing[wt];
			if (!pricing) continue;
			const pct = repartition.find((r) => r.type === wt)?.pourcentage ?? 0;
			const tvaEffective =
				TVA_REDUITE_WORKTYPES.includes(wt) &&
				pricing.tva < 0.1 &&
				pct < TVA_SEUIL_REDUCTION
					? 0.1
					: pricing.tva;
			tvaSum += tvaEffective * pct;
			totalPct += pct;
		}
		if (totalPct > 0) return tvaSum / totalPct;
	}

	const firstWorkType = workTypes[0];
	if (firstWorkType && workTypePricing[firstWorkType]) {
		return workTypePricing[firstWorkType].tva;
	}

	return 0.1;
}

interface RawDetailItem {
	tempsEstime?: string | number;
	tauxHoraire?: string | number;
	fournitures?: string | number;
	gamme?: string;
	item?: string;
	poste?: string;
	quantite?: string;
	remarque?: string;
}

interface RawSimulationResult {
	chiffrage?: { detailsGeneraux?: RawDetailItem[] };
	fiabiliteEstimation?: {
		niveauRisque?: "STABLE" | "INCERTAIN" | "RISQUÉ";
		facteursLimitants?: string[];
	};
	scenariosDecouverte?: SimulationAnalysis.RiskScenario[];
	entete?: SimulationAnalysis.Entete;
	expertiseVisuelle?: string;
	conseilsTechniques?: string[];
	metreEstime?: SimulationAnalysis.EstimatedMeasurements;
}

// ─────────────────────────────────────────────
// FONCTION PRINCIPALE
// ─────────────────────────────────────────────

export function normalizeSimulationResult(
	result: RawSimulationResult,
	visualAnalysis: AnalyzeProjectResult | null,
	classification: ProjectClassification,
	fullPrompt: { system: string; user: string },
): SimulationAnalysis.Result {
	const chiffrage = result.chiffrage || {};

	const workTypes = deriveWorkTypes(classification);

	const repartition = classification.activeWorkTypes.map((wt) => ({
		type: wt.workType,
		pourcentage: wt.pourcentage,
	}));

	// ─────────────────────────────────────────────
	// 1. Normalisation des détails
	// ─────────────────────────────────────────────
	const detailsGeneraux = (chiffrage.detailsGeneraux || []).map((d) => {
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
	const totalHtCalcule = detailsGeneraux.reduce(
		(sum, item) => sum + item.totalHt,
		0,
	);

	// ─────────────────────────────────────────────
	// 3. TVA pondérée
	// ─────────────────────────────────────────────
	const tauxFinal = resolveTvaRate(workTypes, repartition);
	const tvaCalculee = totalHtCalcule * tauxFinal;
	const totalTtcCalcule = totalHtCalcule + tvaCalculee;

	// ─────────────────────────────────────────────
	// 4. Plancher de prix — DÉSACTIVÉ
	//    Cause des sur-estimations sur projets multi-workTypes
	// ─────────────────────────────────────────────
	const correctionPricingApplied = false;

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
	// 7. Fiabilité
	// ─────────────────────────────────────────────
	const facteursLimitants = [
		...(result.fiabiliteEstimation?.facteursLimitants || []),
	];

	const totalFournitures = detailsGeneraux.reduce(
		(sum, d) => sum + d.fournitures,
		0,
	);
	const ratioFournitures =
		totalHtCalcule > 0 ? totalFournitures / totalHtCalcule : 0;

	if (ratioFournitures === 0 && totalHtCalcule > 0) {
		facteursLimitants.push("Fournitures non chiffrées");
	}

	if (!result.scenariosDecouverte?.length) {
		facteursLimitants.push("Aucun scénario de découverte renseigné");
	}

	if (classification.confidence < 0.5) {
		facteursLimitants.push("Classification projet incertaine");
	}

	const facteursLimitantsUniques = [...new Set(facteursLimitants)].filter(
		(f) =>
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
			metreEstime: result.metreEstime ?? undefined,
			chiffrage: {
				totalHtProbable: Math.round(totalHtCalcule * 100) / 100,
				tva: Math.round(tvaCalculee * 100) / 100,
				totalTtcProbable: Math.round(totalTtcCalcule),
				tauxTva: tauxFinal,
				fourchetteEstimation,
				detailsGeneraux: detailsGeneraux.map((d) => ({
					item: d.item,
					quantite: d.quantite,
					remarque: d.remarque,
					totalHt: String(d.totalHt),
					fournitures: String(d.fournitures),
					tauxHoraire: String(d.tauxHoraire),
					tempsEstime: String(d.tempsEstime),
					gamme: d.gamme,
				})),
			},
			fiabilite: {
				niveauRisque,
				facteursLimitants: facteursLimitantsUniques,
			},
		},
		metadata: {
			generatedAt: new Date().toISOString(),
			fullPrompt,
			visualAnalysisUsed: !!visualAnalysis,
			correctionPricingApplied,
			version: "2.3",
		},
	};
}
