import type { AIContext, AideFinanciere } from "@deviscope/shared";
import { workTypePricing } from "../simulation/getWorkTypes";
import { aidesParWorkType } from "../simulation/workTypePricing";

function parseAmount(value: string | number): number {
	if (typeof value === "number") return value;
	if (!value) return 0;
	const cleaned = value.toString().replace(/[€\s]/g, "").replace(/,/g, ".");
	const parsed = parseFloat(cleaned);
	return Number.isNaN(parsed) ? 0 : parsed;
}

export function normalizeSimulationResult(
	result: any,
	visualAnalysis: any,
	workTypes: string[],
	fullPrompt: { system: string; user: string },
	context: AIContext,
) {
	const chiffrage = result.chiffrage || {};
	const primaryWorkType = workTypes?.[0];
	const pricing = primaryWorkType
		? workTypePricing?.[primaryWorkType]
		: undefined;

	const repartition = result.repartition || [];
	const hasRepartition =
		repartition.length > 0 && repartition.some((r: any) => r.pourcentage > 0);

	// ─────────────────────────────────────────────
	// 1. Normalisation des détails — calcul côté code
	// ─────────────────────────────────────────────
	const detailsGeneraux = (chiffrage.detailsGeneraux || []).map((d: any) => {
		const h = parseAmount(d.tempsEstime);
		const taux = parseAmount(d.tauxHoraire);
		const matos = parseAmount(d.fournitures);

		const gammes = { bas: 0.9, moyen: 1.0, haut: 1.35 } as const;
		const coefGamme = gammes[d.gamme as keyof typeof gammes] ?? gammes.moyen;

		const hAjuste = Math.round(h * coefGamme);

		const tauxBrut = taux * coefGamme;
		const tauxAjuste = Math.round(tauxBrut / 5) * 5;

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
			estimationPaliers: d.estimationPaliers || totalLigneCalcule,
			gamme: d.gamme || "moyen",
		};
	});

	// ─────────────────────────────────────────────
	// 2. Totaux HT
	// ─────────────────────────────────────────────
	let totalHtCalcule = detailsGeneraux.reduce((sum: number, item: any) => {
		return sum + parseAmount(item.totalHt);
	}, 0);

	// ─────────────────────────────────────────────
	// 3. TVA — priorité au workType, fallback category
	// ─────────────────────────────────────────────
	const tauxFinal =
		pricing?.tva || (context.category === "building" ? 0.1 : 0.2);

	let tvaCalculee = totalHtCalcule * tauxFinal;
	let totalTtcCalcule = totalHtCalcule + tvaCalculee;

	// ─────────────────────────────────────────────
	// 4. Correction plancher de prix
	// Utilise uniquement les workTypes actifs (répartition > 10%)
	// pour éviter les faux positifs des workTypes détectés mais absents du devis
	// ─────────────────────────────────────────────
	const surfaceTotale =
		result.metreEstime?.surface ??
		visualAnalysis?.technicalObservations?.dimensionsEstimated?.surface;

	let correctionPricingApplied = false;

	const workTypesForPlancher = hasRepartition
		? workTypes.filter((wt) => {
				const p = repartition.find((r: any) => r.type === wt)?.pourcentage || 0;
				return p > 10;
			})
		: workTypes;

	const budgetPlancherTtc = workTypesForPlancher.reduce((max, wt) => {
		const p = workTypePricing[wt];
		if (!p) return max;
		let currentMin = 0;
		if (surfaceTotale && p.prixM2) {
			currentMin = surfaceTotale * p.prixM2.min;
		} else {
			currentMin = p.budgetTypique?.min || 0;
		}
		return Math.max(max, currentMin);
	}, 0);

	const ratioCorrection =
		budgetPlancherTtc > 0 ? totalTtcCalcule / budgetPlancherTtc : 1;

	if (
		totalTtcCalcule < budgetPlancherTtc &&
		ratioCorrection > 0.4 &&
		ratioCorrection < 1
	) {
		totalTtcCalcule = budgetPlancherTtc;
		totalHtCalcule = totalTtcCalcule / (1 + tauxFinal);
		tvaCalculee = totalTtcCalcule - totalHtCalcule;
		correctionPricingApplied = true;
	}

	// ─────────────────────────────────────────────
	// 5. Fourchette selon niveau de risque IA
	// ─────────────────────────────────────────────
	const niveauRisque = result.fiabiliteDevis?.niveauRisque || "INCERTAIN";

	const configRisque = {
		STABLE: { min: 0.9, max: 1.1 },
		INCERTAIN: { min: 0.85, max: 1.2 },
		RISQUÉ: { min: 0.8, max: 1.4 },
	};

	const marge =
		configRisque[niveauRisque as keyof typeof configRisque] ||
		configRisque["INCERTAIN"];

	const fourchetteEstimation = {
		min: Math.round(totalTtcCalcule * marge.min),
		max: Math.round(totalTtcCalcule * marge.max),
		remarque: `Niveau de risque : ${niveauRisque.toLowerCase()}.`,
	};

	// ─────────────────────────────────────────────
	// 6. Écarts pour logs
	// ─────────────────────────────────────────────
	const ecartHt = Math.abs(
		totalHtCalcule - parseAmount(chiffrage.totalHtProbable),
	);
	const ecartTtc = Math.abs(
		totalTtcCalcule - parseAmount(chiffrage.totalTtcProbable),
	);

	if (ecartHt > 100) {
		console.warn("⚠️ Écart HT significatif :", {
			htIA: chiffrage.totalHtProbable,
			htRecalcule: totalHtCalcule,
		});
	}

	// ─────────────────────────────────────────────
	// 7. Aides financières — filtrées par répartition
	// ─────────────────────────────────────────────
	const aidesFinancieres: AideFinanciere[] = (
		hasRepartition
			? workTypes.filter((wt) => {
					const poids =
						repartition.find((r: any) => r.type === wt)?.pourcentage || 0;
					return poids > 20;
				})
			: workTypes
	)
		.flatMap((wt) => aidesParWorkType[wt] ?? [])
		.filter(
			(aide, index, self) =>
				self.findIndex((a) => a.nom === aide.nom) === index,
		);

	// ─────────────────────────────────────────────
	// 8. Indice de fiabilité — hybride IA + malus code
	//
	// L'IA évalue la qualité contextuelle (description, complexité, risques)
	// Le code sanctionne uniquement les anomalies techniques objectives et mesurables
	// Pas de malus sur postesManquants (trop de faux positifs)
	// ─────────────────────────────────────────────
	let indice = result.fiabiliteDevis?.indice ?? 0.75;
	const facteursLimitants = [
		...(result.fiabiliteDevis?.facteursLimitants || []),
	];

	// Malus : aucune fourniture chiffrée
	const totalFournitures = detailsGeneraux.reduce(
		(sum: number, d: any) => sum + d.fournitures,
		0,
	);
	const ratioFournitures =
		totalHtCalcule > 0 ? totalFournitures / totalHtCalcule : 0;

	if (ratioFournitures === 0 && totalHtCalcule > 0) {
		indice = Math.max(0.35, indice - 0.2);
		facteursLimitants.push("Fournitures non chiffrées");
	}

	// Malus : prix initial sous le plancher de marché
	if (correctionPricingApplied) {
		indice = Math.max(0.35, indice - 0.1);
		facteursLimitants.push(
			"Prix initial sous le seuil minimum du marché (corrigé automatiquement)",
		);
	}

	// Malus : aucun scénario de découverte
	if (!result.scenariosDecouverte?.length) {
		indice = Math.max(0.35, indice - 0.05);
		facteursLimitants.push("Aucun scénario de découverte renseigné");
	}

	// Bonus : analyse visuelle disponible
	if (visualAnalysis) {
		indice = Math.min(0.98, indice + 0.05);
	}

	const indiceFinal = Math.min(0.98, Math.max(0.1, indice));

	// ─────────────────────────────────────────────
	// 9. Retour normalisé
	// ─────────────────────────────────────────────
	return {
		data: {
			workTypes,
			repartition,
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
				indice: indiceFinal,
				facteursLimitants,
			},
		},
		metadata: {
			generatedAt: new Date().toISOString(),
			fullPrompt,
			visualAnalysisUsed: !!visualAnalysis,
			version: "2.0",
		},
	};
}
