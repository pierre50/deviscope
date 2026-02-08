import type { ProjectAnalysis } from "@deviscope/shared";

export interface PreparedQuoteData {
	entreprise: string;
	totalHt: number;
	totalTtc: number;
	postes: Array<{
		label: string;
		totalHt: number;
		totalTtc: number;
	}>;
}

export interface ComparisonTableRow {
	poste: string;
	[key: string]: string | number;
	ecartMax: string;
}

/**
 * Prépare les quotes pour la comparaison (extraction données clés)
 */
export function prepareQuotesForComparison(
	quotes: ProjectAnalysis[],
): PreparedQuoteData[] {
	return quotes.map((q) => ({
		entreprise:
			q.data.legalAudit?.companyName ||
			q.data.rawExtraction?.entreprise ||
			"Non renseigné",
		totalHt: q.data.rawExtraction?.totalHt || 0,
		totalTtc: q.data.rawExtraction?.totalTtc || 0,
		postes: (q.data.rawExtraction?.postes || []).map((p) => ({
			label: p.label,
			totalHt: p.totalHt || 0,
			totalTtc: p.totalTtc || 0,
		})),
	}));
}

/**
 * Génère le tableau comparatif ligne par ligne
 */
export function buildComparisonTable(
	preparedQuotes: PreparedQuoteData[],
): ComparisonTableRow[] {
	if (preparedQuotes.length === 0) return [];

	// Récupère tous les postes uniques
	const allPostes = new Set<string>();
	preparedQuotes.forEach((q) => {
		q.postes.forEach((p) => {
			const normalizedLabel = p.label.substring(0, 50);
			allPostes.add(normalizedLabel);
		});
	});

	// Ajoute le total
	allPostes.add("TOTAL TTC");

	// Crée le tableau comparatif
	const tableau: ComparisonTableRow[] = [];

	allPostes.forEach((poste) => {
		if (poste === "TOTAL TTC") {
			// Ligne total
			const row: any = { poste: "💰 TOTAL TTC" };

			preparedQuotes.forEach((q) => {
				row[q.entreprise] = `${q.totalTtc.toFixed(2)} €`;
			});

			// Calcule écart max
			const totals = preparedQuotes.map((q) => q.totalTtc);
			const max = Math.max(...totals);
			const min = Math.min(...totals);
			const ecart = ((max - min) / min) * 100;

			row.ecartMax = `${ecart.toFixed(0)}%`;

			if (ecart > 30) {
				row.alerte = "Écart significatif détecté";
			}

			tableau.push(row);
		} else {
			// Ligne poste normal
			const row: any = { poste };
			const prices: number[] = [];

			preparedQuotes.forEach((q) => {
				const found = q.postes.find((p) => p.label.substring(0, 50) === poste);
				if (found) {
					row[q.entreprise] = `${found.totalTtc.toFixed(2)} €`;
					prices.push(found.totalTtc);
				} else {
					row[q.entreprise] = "N/A";
				}
			});

			// Calcule écart max sur ce poste
			if (prices.length > 0) {
				const max = Math.max(...prices);
				const min = Math.min(...prices);
				const ecart = min > 0 ? ((max - min) / min) * 100 : 0;

				row.ecartMax = `${ecart.toFixed(0)}%`;

				// Alerte si écart > 25%
				if (ecart > 25) {
					const devisLeMoinsCher =
						preparedQuotes[prices.indexOf(min)]?.entreprise;
					row.alerte = `${devisLeMoinsCher} anormalement bas`;
				}
			}

			tableau.push(row);
		}
	});

	return tableau;
}

/**
 * Pré-génère les données comparatives en utilisant les VRAIS scores issus des analyses individuelles
 */
export function preGenerateComparisonData(quotes: ProjectAnalysis[]) {
	if (quotes.length === 0) {
		return {
			classementFinal: [],
			analyseParDevis: [],
			alertesCritiques: [],
			syntheseExecutive: "",
		};
	}

	// 1. Tri par prix TTC (pour les calculs d'écarts)
	const sortedByPrice = [...quotes].sort(
		(a, b) =>
			(a.data.rawExtraction?.totalTtc || 0) -
			(b.data.rawExtraction?.totalTtc || 0),
	);

	const minPrice = sortedByPrice[0]!.data.rawExtraction?.totalTtc || 0;
	const maxPrice =
		sortedByPrice[quotes.length - 1]!.data.rawExtraction?.totalTtc || 0;
	const ecartTotal =
		minPrice > 0 ? ((maxPrice - minPrice) / minPrice) * 100 : 0;

	// 2. CLASSEMENT FINAL : On utilise ton VERDICT global déjà calculé
	const classementFinal = [...quotes]
		.sort(
			(a, b) =>
				(b.data.verdict?.globalScore || 0) - (a.data.verdict?.globalScore || 0),
		)
		.map((q, idx) => {
			const extraction = q.data.rawExtraction;
			const score = q.data.verdict?.globalScore || 0;

			return {
				rang: idx + 1,
				devis: extraction?.entreprise || `Devis ${idx + 1}`,
				note: parseFloat((score / 10).toFixed(1)), // On remet sur 10
				justification: q.data.verdict?.expertVerdict?.substring(0, 150) + "...",
			};
		});

	// 3. ANALYSE PAR DEVIS : Mapping direct de tes nouvelles interfaces
	const analyseParDevis = quotes.map((q, idx) => {
		const raw = q.data.rawExtraction;
		const tech = q.data.technicalAnalysis;
		const legal = q.data.legalAudit;
		const score = q.data.verdict?.globalScore || 0;

		return {
			devisId: `Devis ${idx + 1}`,
			entreprise: raw?.entreprise || `Devis ${idx + 1}`,
			totalHt: raw?.totalHt || 0,
			totalTtc: raw?.totalTtc || 0,
			noteGlobale: parseFloat((score / 10).toFixed(1)),
			conformite: {
				// On utilise tes nouveaux booléens camelCase
				mentionsLegales: legal?.missingLegalFields?.length === 0,
				assurances: legal?.insuranceMention || false,
				garanties: !!raw?.garanties,
				isRge: legal?.isRge || false,
				santeOk: legal?.healthStatus === "OK",
			},
			pointsForts: [
				...new Set([
					...(tech?.strengths || []),
					...(legal?.isRge ? ["RGE certifié"] : []),
				]),
			],
			pointsFaibles: [
				...new Set([...(tech?.redFlags || []), ...(tech?.missingItems || [])]),
			],
		};
	});

	// 4. ALERTES CRITIQUES (Ton moteur de règles métier)
	const alertesCritiques: any[] = [];

	if (ecartTotal > 30) {
		alertesCritiques.push({
			type: "prix_anormal",
			gravite: "haute",
			devisConcerne:
				sortedByPrice[quotes.length - 1]!.data.rawExtraction?.entreprise || "",
			description: `Écart de ${ecartTotal.toFixed(0)}% détecté.`,
			recommandation: `Vérifier la cohérence des prestations.`,
		});
	}

	quotes.forEach((q) => {
		const legal = q.data.legalAudit;
		const name = q.data.rawExtraction?.entreprise || "Inconnu";

		if (legal?.healthStatus === "CRITICAL") {
			alertesCritiques.push({
				type: "conformite",
				gravite: "haute",
				devisConcerne: name,
				description: `⚠️ SANTÉ LÉGALE CRITIQUE : ${legal.lastProcedureType || "Problème BODACC"}`,
				recommandation: "❌ À ÉVITER - Risque de défaillance entreprise.",
			});
		}

		if (!legal?.isRge && q.metadata?.domain === "building") {
			alertesCritiques.push({
				type: "conformite",
				gravite: "moyenne",
				devisConcerne: name,
				description: "Non certifié RGE.",
				recommandation: "Attention : Inéligible aux aides MaPrimeRénov'.",
			});
		}
	});

	return {
		classementFinal,
		analyseParDevis,
		alertesCritiques,
		syntheseExecutive: `Analyse de ${quotes.length} devis complétée. Écart de prix : ${ecartTotal.toFixed(0)}%.`,
	};
}
