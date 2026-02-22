import type { AIContext } from "@deviscope/shared";

const checklistParWorkType: Record<string, { terme: string; label: string }[]> =
	{
		menuiserie: [
			{ terme: "dépose", label: "Dépose / démolition" },
			{ terme: "finition", label: "Finitions / rebouchage" },
		],
		salle_de_bain: [
			{ terme: "dépose", label: "Dépose / démolition" },
			{ terme: "évacuation", label: "Évacuation déchets" },
			{ terme: "étanchéité", label: "Étanchéité (SEL/SPEC)" },
			{ terme: "plomberie", label: "Plomberie" },
			{ terme: "électric", label: "Électricité" },
			{ terme: "finition", label: "Finitions" },
		],
		cuisine: [
			{ terme: "dépose", label: "Dépose ancienne cuisine" },
			{ terme: "plomberie", label: "Plomberie" },
			{ terme: "électric", label: "Électricité" },
			{ terme: "finition", label: "Finitions" },
		],
		extension: [
			{ terme: "fondation", label: "Fondations / dalle" },
			{ terme: "étanchéité", label: "Étanchéité raccordement façade" },
			{ terme: "couverture", label: "Couverture / toiture" },
			{ terme: "finition", label: "Finitions intérieures" },
		],
		toiture: [
			{ terme: "échafaudage", label: "Échafaudage" },
			{ terme: "dépose", label: "Dépose ancienne couverture" },
			{ terme: "zinguerie", label: "Zinguerie / gouttières" },
			{ terme: "évacuation", label: "Évacuation déchets" },
		],
		facade: [
			{ terme: "échafaudage", label: "Échafaudage" },
			{ terme: "nettoyage", label: "Nettoyage haute pression" },
			{ terme: "finition", label: "Finitions" },
		],
		isolation: [
			{ terme: "pare-vapeur", label: "Pare-vapeur" },
			{ terme: "finition", label: "Finitions" },
		],
		amenagement_interieur: [
			{ terme: "charpente", label: "Vérification charpente" },
			{ terme: "isolation", label: "Isolation thermique" },
			{ terme: "pare-vapeur", label: "Pare-vapeur" },
			{ terme: "électric", label: "Électricité" },
			{ terme: "finition", label: "Finitions" },
		],
		gros_oeuvre: [
			{ terme: "terrassement", label: "Terrassement" },
			{ terme: "fondation", label: "Fondations" },
			{ terme: "évacuation", label: "Évacuation déchets" },
		],
		plomberie: [
			{ terme: "dépose", label: "Dépose installation existante" },
			{ terme: "test", label: "Tests étanchéité" },
		],
		electricite: [
			{ terme: "tableau", label: "Tableau électrique" },
			{ terme: "test", label: "Tests et mise en service" },
		],
		renovation_interieure: [
			{ terme: "dépose", label: "Dépose / démolition" },
			{ terme: "évacuation", label: "Évacuation déchets" },
			{ terme: "finition", label: "Finitions" },
			{ terme: "nettoyage", label: "Nettoyage chantier" },
		],
	};

const checklistDefaut = [
	{ terme: "dépose", label: "Dépose / démolition" },
	{ terme: "évacuation", label: "Évacuation déchets" },
	{ terme: "finition", label: "Finitions" },
];

function parseAmount(value: string | number): number {
	if (typeof value === "number") return value;
	if (!value) return 0;

	const cleaned = value.toString().replace(/[€\s]/g, "").replace(/,/g, ".");

	const parsed = parseFloat(cleaned);
	return Number.isNaN(parsed) ? 0 : parsed;
}

function formatAmount(value: number): string {
	return new Intl.NumberFormat("fr-FR", {
		style: "currency",
		currency: "EUR",
	}).format(value);
}

export function normalizeSimulationResult(
	result: any,
	visualAnalysis: any,
	workTypes: string[],
	context: AIContext,
) {
	const chiffrage = result.chiffrage || {};

	const detailsGeneraux = (chiffrage.detailsGeneraux || []).map((d: any) => ({
		item: d.item || d.poste || "Poste non défini",
		quantite: d.quantite || "N/A",
		remarque: d.remarque || "",
		totalHt: d.totalHt || "0 €",
		fournitures: d.fournitures || "0 €",
		tauxHoraire: d.tauxHoraire || "N/A",
		tempsEstime: d.tempsEstime || "N/A",
		estimationPaliers: d.estimationPaliers || d.totalHt || "Non chiffré",
	}));

	const totalHtCalcule = detailsGeneraux.reduce((sum: number, item: any) => {
		return sum + parseAmount(item.totalHt);
	}, 0);

	const tauxTva = context.category === "building" ? 0.055 : 0.2;

	const tvaOriginale = parseAmount(chiffrage.tva);
	const tauxTvaDetecte =
		totalHtCalcule > 0 ? tvaOriginale / totalHtCalcule : tauxTva;

	const tauxFinal = [0.055, 0.1, 0.2].includes(
		Math.round(tauxTvaDetecte * 1000) / 1000,
	)
		? tauxTvaDetecte
		: tauxTva;

	const tvaCalculee = totalHtCalcule * tauxFinal;
	const totalTtcCalcule = totalHtCalcule + tvaCalculee;

	let fourchetteEstimation = chiffrage.fourchetteEstimation || {
		min: 0,
		max: 0,
	};

	const minFourni = parseAmount(fourchetteEstimation.min);
	const maxFourni = parseAmount(fourchetteEstimation.max);

	if (
		minFourni === 0 ||
		maxFourni === 0 ||
		minFourni > totalTtcCalcule ||
		maxFourni < totalTtcCalcule
	) {
		fourchetteEstimation = {
			min: Math.round(totalTtcCalcule * 0.85),
			max: Math.round(totalTtcCalcule * 1.15),
		};
	}

	const ecartHt = Math.abs(
		totalHtCalcule - parseAmount(chiffrage.totalHtProbable),
	);
	const ecartTtc = Math.abs(
		totalTtcCalcule - parseAmount(chiffrage.totalTtcProbable),
	);

	if (ecartHt > 10 || ecartTtc > 10) {
		console.warn("⚠️ Corrections appliquées sur les totaux :");
		console.warn(
			`  - HT IA: ${chiffrage.totalHtProbable} → Recalculé: ${formatAmount(totalHtCalcule)}`,
		);
		console.warn(
			`  - TVA IA: ${chiffrage.tva} → Recalculée: ${formatAmount(tvaCalculee)} (taux ${(tauxFinal * 100).toFixed(1)}%)`,
		);
		console.warn(
			`  - TTC IA: ${chiffrage.totalTtcProbable} → Recalculé: ${formatAmount(totalTtcCalcule)}`,
		);
	}

	const postesManquantsPotentiels: string[] = [];
	if (context.category === "building") {
		const postes = detailsGeneraux.map((d: any) => d.item.toLowerCase());
		const primaryWorkType = workTypes?.[0];
		const checklist =
			checklistParWorkType[primaryWorkType ?? ""] ?? checklistDefaut;
		for (const check of checklist) {
			if (!postes.some((p: any) => p.includes(check.terme))) {
				postesManquantsPotentiels.push(check.label);
			}
		}
	}

	let indice = result.fiabiliteDevis?.indice || 0.5;
	const facteursLimitants = [
		...(result.fiabiliteDevis?.facteursLimitants || []),
	];

	if (ecartHt > 50) {
		indice = Math.max(0.3, indice - 0.15);
		facteursLimitants.push(
			"Calculs corrigés automatiquement (écart significatif)",
		);
	}

	if (postesManquantsPotentiels.length > 0) {
		indice = Math.max(0.4, indice - 0.1);
		facteursLimitants.push(
			`Postes potentiellement manquants : ${postesManquantsPotentiels.join(", ")}`,
		);
	}

	return {
		data: {
			workTypes,
			entete: result.entete,
			expertiseVisuelle:
				result.expertiseVisuelle ||
				visualAnalysis?.technicalObservations?.currentState ||
				"",
			conseilsTechniques: result.conseilsTechniques || [],
			scenariosDecouverte: result.scenariosDecouverte || [],
			metreEstime: result.metreEstime || null,

			chiffrage: {
				totalHtProbable: totalHtCalcule,
				tva: tvaCalculee,
				totalTtcProbable: totalTtcCalcule,
				tauxTva: tauxFinal,
				fourchetteEstimation: {
					min: fourchetteEstimation.min,
					max: fourchetteEstimation.max,
				},
				detailsGeneraux,
			},

			fiabilite: {
				indice,
				facteursLimitants,
				postesManquantsPotentiels,
			},
		},
		metadata: {
			domain: context.category,
			location: context.postalCode || "Non renseigné",
			analyzedAt: new Date().toISOString(),
			confidenceIndex: indice,
			correctionApplied: ecartHt > 10 || ecartTtc > 10,
		},
		rawAnalysis: {
			visualAnalysis,
			fullSimulation: result,
			correctionDetails:
				ecartHt > 10
					? {
							htOriginal: chiffrage.totalHtProbable,
							htRecalcule: totalHtCalcule,
							tvaOriginale: chiffrage.tva,
							tvaRecalculee: tvaCalculee,
						}
					: null,
		},
	};
}
