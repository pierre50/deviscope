import type { AIContext } from "@deviscope/shared";

/**
 * Normalise le résultat de l'IA.
 * On part du principe que le prompt impose le camelCase.
 */
export function normalizeSimulationResult(
	result: any,
	visualAnalysis: any,
	context: AIContext,
) {
	const chiffrage = result.chiffrage || {};

	// 1. Mapping strict en camelCase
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

	// 2. Construction de l'objet final
	return {
		data: {
			entete: result.entete,
			expertiseVisuelle:
				result.expertiseVisuelle ||
				visualAnalysis?.technicalObservations?.currentState ||
				"",
			devisMarkdown: result.devisMarkdown || "",
			conseilsTechniques: result.conseilsTechniques || [],
			scenariosDecouverte: result.scenariosDecouverte || [],
			metreEstime: result.metreEstime || null,

			chiffrage: {
				totalTtcProbable: chiffrage.totalTtcProbable || 0,
				totalHtProbable: chiffrage.totalHtProbable || 0,
				tva: chiffrage.tva || 0,
				fourchetteEstimation: chiffrage.fourchetteEstimation || {
					min: 0,
					max: 0,
				},
				detailsGeneraux,
			},

			fiabilite: {
				indice: result.fiabiliteDevis?.indice || 0.5,
				facteursLimitants: result.fiabiliteDevis?.facteursLimitants || [],
			},
		},
		metadata: {
			domain: context.category,
			location: context.postalCode || "Non renseigné",
			analyzedAt: new Date().toISOString(),
			confidenceIndex: result.fiabiliteDevis?.indice || 0.5,
		},
		rawAnalysis: {
			visualAnalysis,
			fullSimulation: result,
		},
	};
}
