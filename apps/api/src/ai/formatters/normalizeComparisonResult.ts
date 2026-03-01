import type { ComparisonAnalysis } from "@deviscope/shared";

export function normalizeComparisonResult(
	rawData: any,
	fullPrompt: { system: string; user: string },
): ComparisonAnalysis.Result {
	const classementFinal = (rawData.classementFinal || []).map(
		(item: any, index: number) => ({
			rang: item.rang || index + 1,
			devis: item.devis || item.entreprise || `Devis ${index + 1}`,
			note: Number(item.note || item.noteGlobale || 0),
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
				// Fix : accepte les deux variantes de clé + fallback false explicite
				delais: Boolean(
					devis.conformite?.delais ?? devis.conformite?.delai ?? false,
				),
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
		alternatives: String(rawData.recommandationFinale?.alternatives || ""),
	};

	// Fix : unification de toutes les variantes de clé nextSteps, sans doublon
	const nextSteps = [
		...(Array.isArray(rawData.nextSteps) ? rawData.nextSteps.map(String) : []),
		...(Array.isArray(rawData.prochainesEtapes)
			? rawData.prochainesEtapes.map(String)
			: []),
	];

	return {
		data: {
			syntheseExecutive: String(rawData.syntheseExecutive || ""),
			classementFinal,
			analyseParDevis,
			alertesCritiques,
			recommandationFinale,
			nextSteps: [...new Set(nextSteps)],
			tableauComparatif: rawData.tableauComparatif || [],
		},
		metadata: {
			generatedAt: new Date().toISOString(),
			fullPrompt,
			version: "2.2",
		},
	};
}
