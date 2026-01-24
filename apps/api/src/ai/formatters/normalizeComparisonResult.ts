/**
 * Nettoie et valide la réponse OpenAI pour éviter les NaN, missing fields, etc.
 */
export function normalizeComparisonResult(rawData: any): any {
	const classementFinal = (rawData.classementFinal || []).map(
		(item: any, idx: number) => ({
			rang: item.rang || idx + 1,
			devis: item.devis || item.entreprise || `Devis ${idx + 1}`,
			note: Number(item.note || item.noteGlobale || 0), // Force number
			justification: String(item.justification || ""),
		}),
	);

	const analyseParDevis = (rawData.analyseParDevis || []).map(
		(devis: any, idx: number) => ({
			devisId: devis.devisId || `Devis ${idx + 1}`,
			entreprise: devis.entreprise || devis.devisId || `Devis ${idx + 1}`,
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
			rawData.recommandation_finale?.devis_recommande ||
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
				rawData.recommandation_finale?.alternatives ||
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
		...(Array.isArray(rawData.prochaines_etapes)
			? rawData.prochaines_etapes.map(String)
			: []),
	];

	return {
		syntheseExecutive: String(rawData.syntheseExecutive || ""),
		classementFinal,
		analyseParDevis,
		alertesCritiques,
		recommandationFinale,
		nextSteps: [...new Set(nextSteps)], // Remove duplicates
		tableauComparatif: rawData.tableauComparatif || [],
	};
}
