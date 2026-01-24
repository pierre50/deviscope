import type { AIContext } from "@deviscope/shared";

/**
 * Normalise le résultat brut de l'IA pour garantir
 * la cohérence des données envoyées au Frontend.
 */
export function normalizeSimulationResult(
	result: any,
	visualAnalysis: any,
	context: AIContext,
) {
	// 1. Extraction sécurisée du chiffrage
	const chiffrage = result.chiffrage || {};

	// 2. Mapping riche des détails (Postes par postes)
	const detailsGeneraux = (chiffrage.details_generaux || []).map((d: any) => ({
		item: d.item || d.poste || "Poste non défini",
		quantite: d.quantite || "N/A",
		remarque: d.remarque || d.description || "",
		// On nettoie les strings pour s'assurer d'avoir des valeurs cohérentes
		totalHt: d.total_ht || d.totalHt || "0 €",
		fournitures: d.fournitures || "0 €",
		tauxHoraire: d.taux_horaire || d.tauxHoraire || "N/A",
		tempsEstime: d.temps_estime || d.tempsEstime || "N/A",
		// Compatibilité pour l'affichage simple
		estimationPaliers: d.estimation_paliers || d.total_ht || "Non chiffré",
	}));

	// 3. Construction de l'objet de retour final
	return {
		data: {
			// Priorité à l'expertise textuelle de la simulation, fallback sur l'analyse visuelle
			entete: result.entete,
			expertiseVisuelle:
				result.expertise_visuelle ||
				visualAnalysis?.technical_observations?.currentState ||
				"",
			devisMarkdown: result.devis_markdown || "",
			conseilsTechniques: result.conseils_techniques || [],

			// Données cruciales pour l'UX de Deviscope
			scenariosDecouverte:
				result.scenarios_decouverte || result.scenariosDecouverte || [],
			metreEstime: result.metre_estime || result.metreEstime || null,

			chiffrage: {
				totalTtcProbable:
					chiffrage.total_ttc_probable || chiffrage.totalTtcProbable || 0,
				totalHtProbable:
					chiffrage.total_ht_probable || chiffrage.totalHtProbable || 0,
				tva: chiffrage.tva || 0,
				fourchetteEstimation: chiffrage.fourchette_estimation ||
					chiffrage.fourchetteEstimation || {
						min: 0,
						max: 0,
					},
				detailsGeneraux,
			},

			// Analyse de fiabilité (facteurs limitants)
			fiabilite: {
				indice:
					result.fiabilite_devis?.indice ||
					result.fiabiliteDevis?.indice ||
					0.5,
				facteursLimitants:
					result.fiabilite_devis?.facteurs_limitants ||
					result.fiabiliteDevis?.facteursLimitants ||
					[],
			},
		},
		metadata: {
			domain: context.category,
			location: context.postalCode || "Non renseigné",
			analyzedAt: new Date().toISOString(),
			confidenceIndex:
				result.fiabilite_devis?.indice ||
				visualAnalysis?.confidenceVisual ||
				0.5,
		},
		// On garde l'historique complet pour la nouvelle colonne raw_analysis de ta DB
		rawAnalysis: {
			visualAnalysis,
			fullSimulation: result,
		},
	};
}
