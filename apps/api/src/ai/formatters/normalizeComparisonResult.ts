import type { ComparisonAnalysis } from "@deviscope/shared";

/**
 * Nettoie et valide la réponse OpenAI pour éviter les NaN, missing fields, etc.
 */
export function normalizeComparisonResult(
	rawData: any,
): ComparisonAnalysis.Data {
	const classementFinal = (rawData.classementFinal || []).map(
		(item: any, index: number) => ({
			rang: item.rang || index + 1,
			devis: item.devis || item.entreprise || `Devis ${index + 1}`,
			note: Number(item.note || item.noteGlobale || 0), // Force number
			justification: String(item.justification || ""),
		}),
	);

	const analyseParDevis = (rawData.analyseParDevis || []).map(
		(devis: any, index: number) => ({
			devisId: devis.devisId || `Devis ${index + 1}`,
			entreprise: devis.entreprise || devis.devisId || `Devis ${index + 1}`,
			totalHt: Number(devis.totalHt || 0),
			totalTtc: Number(devis.totalTtc || 0),
			noteGlobale: Number(devis.noteGlobale || devis.note || 0),
			conformite: {
				mentionsLegales: Boolean(
					devis.conformite?.mentionsLegales ||
						devis.conformite?.mentions_legales,
				),
				assurances: Boolean(devis.conformite?.assurances),
				garanties: Boolean(devis.conformite?.garanties),
				delais: Boolean(devis.conformite?.delais),
			},
			pointsForts: Array.isArray(devis.pointsForts)
				? devis.pointsForts.map(String)
				: [],
			pointsFaibles: Array.isArray(devis.pointsFaibles)
				? devis.pointsFaibles.map(String)
				: [],
		}),
	);

	const alertesCritiques = (rawData.alertesCritiques || []).map(
		(alerte: any) => ({
			type: String(alerte.type || "autre"),
			gravite: String(alerte.gravite || "moyenne"),
			devisConcerne:
				alerte.devisConcerne || alerte.entreprise || "Devis non identifié",
			description: String(alerte.description || ""),
			montantImpacte: String(alerte.montantImpacte || ""),
			recommandation: String(alerte.recommandation || ""),
		}),
	);

	const recommandationFinale = {
		devisRecommande:
			rawData.recommandationFinale?.devisRecommande ||
			rawData.recommandationFinale?.devis_recommande ||
			classementFinal[0]?.devis ||
			"",
		raisons: Array.isArray(rawData.recommandationFinale?.raisons)
			? rawData.recommandationFinale.raisons.map(String)
			: [],
		conditions: Array.isArray(rawData.recommandationFinale?.conditions)
			? rawData.recommandationFinale.conditions.map(String)
			: [],
		alternatives: String(
			rawData.recommandationFinale?.alternatives ||
				rawData.recommandationFinale?.alternatives ||
				"",
		),
	};

	const nextSteps = [
		...(Array.isArray(rawData.nextSteps) ? rawData.nextSteps.map(String) : []),
		...(Array.isArray(rawData.next_steps)
			? rawData.next_steps.map(String)
			: []),
		...(Array.isArray(rawData.prochainesEtapes)
			? rawData.prochainesEtapes.map(String)
			: []),
		...(Array.isArray(rawData.prochainesEtapes)
			? rawData.prochainesEtapes.map(String)
			: []),
	];

	return {
		syntheseExecutive: String(rawData.syntheseExecutive || ""),
		classementFinal,
		analyseParDevis,
		alertesCritiques,
		recommandationFinale,
		nextSteps: [...new Set(nextSteps)],
		tableauComparatif: rawData.tableauComparatif || [],
	};
}
