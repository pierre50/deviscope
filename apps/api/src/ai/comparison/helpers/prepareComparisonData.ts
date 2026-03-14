import type { ProjectAnalysis, QuoteAnalysis } from "@deviscope/shared";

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

export interface ComparisonPreGeneratedData {
	classementFinal: Array<{
		rang: number;
		devis: string;
		note: number;
		justification: string;
	}>;
	analyseParDevis: Array<{
		devisId: string;
		entreprise: string;
		totalHt: number;
		totalTtc: number;
		noteGlobale: number;
		conformite: {
			mentionsLegales: boolean;
			assurances: boolean;
			garanties: boolean;
			delais: boolean;
			isRge: boolean;
			santeOk: boolean;
		};
		pointsForts: string[];
		pointsFaibles: string[];
		missingItems: string[];
	}>;
	alertesCritiques: Array<{
		type: string;
		gravite: "haute" | "moyenne" | "faible";
		devisConcerne: string;
		description: string;
		recommandation: string;
	}>;
	syntheseExecutive: string;
}

const RGE_RELEVANT_WORKTYPES = [
	"isolation",
	"menuiserie",
	"chauffage",
	"climatisation",
	"vmc",
	"pompe_a_chaleur",
	"chauffe_eau",
	"photovoltaique",
];

function isRgeRelevant(quotes: ProjectAnalysis<QuoteAnalysis.Data>[]): boolean {
	return quotes.some((q) =>
		q.data.classification?.activeWorkTypes?.some((wt) =>
			RGE_RELEVANT_WORKTYPES.includes(wt.workType),
		),
	);
}

export function prepareQuotesForComparison(
	quotes: ProjectAnalysis<QuoteAnalysis.Data>[],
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

export function buildComparisonTable(
	preparedQuotes: PreparedQuoteData[],
): ComparisonTableRow[] {
	if (preparedQuotes.length === 0) return [];

	const allPostes = new Set<string>();
	preparedQuotes.forEach((q) => {
		q.postes.forEach((p) => {
			allPostes.add(p.label.substring(0, 50));
		});
	});
	allPostes.add("TOTAL TTC");

	const tableau: ComparisonTableRow[] = [];

	allPostes.forEach((poste) => {
		if (poste === "TOTAL TTC") {
			const row: Record<string, string | number> = {
				poste: "TOTAL TTC",
				ecartMax: "",
			};
			preparedQuotes.forEach((q) => {
				row[q.entreprise] = `${q.totalTtc.toFixed(2)} €`;
			});
			const totals = preparedQuotes.map((q) => q.totalTtc);
			const max = Math.max(...totals);
			const min = Math.min(...totals);
			const ecart = min > 0 ? ((max - min) / min) * 100 : 0;
			row.ecartMax = `${ecart.toFixed(0)}%`;
			if (ecart > 30) row.alerte = "Écart significatif détecté";
			tableau.push(row as ComparisonTableRow);
		} else {
			const row: Record<string, string | number> = { poste, ecartMax: "" };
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
			if (prices.length > 0) {
				const max = Math.max(...prices);
				const min = Math.min(...prices);
				const ecart = min > 0 ? ((max - min) / min) * 100 : 0;
				row.ecartMax = `${ecart.toFixed(0)}%`;
				if (ecart > 25) {
					const devisLeMoinsCher =
						preparedQuotes[prices.indexOf(min)]?.entreprise;
					row.alerte = `${devisLeMoinsCher} anormalement bas`;
				}
			}
			tableau.push(row as ComparisonTableRow);
		}
	});

	return tableau;
}

export function preGenerateComparisonData(
	quotes: ProjectAnalysis<QuoteAnalysis.Data>[],
): ComparisonPreGeneratedData {
	if (quotes.length === 0) {
		return {
			classementFinal: [],
			analyseParDevis: [],
			alertesCritiques: [],
			syntheseExecutive: "",
		};
	}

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

	const classementFinal = [...quotes]
		.sort(
			(a, b) =>
				(b.data.verdict?.globalScore || 0) - (a.data.verdict?.globalScore || 0),
		)
		.map((q, index) => ({
			rang: index + 1,
			devis: q.data.rawExtraction?.entreprise || `Devis ${index + 1}`,
			note: parseFloat(((q.data.verdict?.globalScore || 0) / 10).toFixed(1)),
			justification:
				[
					q.data.verdict?.recommendation,
					q.data.verdict?.expertVerdict?.substring(0, 120),
				]
					.filter(Boolean)
					.join(" — ") + "...",
		}));

	const analyseParDevis = quotes.map((q, index) => {
		const raw = q.data.rawExtraction;
		const tech = q.data.technicalAnalysis;
		const legal = q.data.legalAudit;
		const score = q.data.verdict?.globalScore || 0;

		return {
			devisId: `Devis ${index + 1}`,
			entreprise: raw?.entreprise || `Devis ${index + 1}`,
			totalHt: raw?.totalHt || 0,
			totalTtc: raw?.totalTtc || 0,
			noteGlobale: parseFloat((score / 10).toFixed(1)),
			conformite: {
				mentionsLegales: (legal?.missingLegalFields?.length ?? 1) === 0,
				assurances: legal?.insuranceMention || false,
				garanties: !!raw?.garanties,
				delais: !!raw?.delaiExecution || !!raw?.validiteJours,
				isRge: legal?.isRge || false,
				santeOk: legal?.healthStatus === "OK",
			},
			pointsForts: [
				...new Set([
					...(tech?.strengths || []),
					...(legal?.isRge ? ["RGE certifié"] : []),
				]),
			],
			// redFlags uniquement — missingItems dans champ dédié
			pointsFaibles: [...new Set(tech?.redFlags || [])],
			missingItems: [...new Set(tech?.missingItems || [])],
		};
	});

	const alertesCritiques: ComparisonPreGeneratedData["alertesCritiques"] = [];
	const rgeRelevant = isRgeRelevant(quotes);

	if (ecartTotal > 30) {
		alertesCritiques.push({
			type: "prix_anormal",
			gravite: "haute",
			devisConcerne:
				sortedByPrice[quotes.length - 1]!.data.rawExtraction?.entreprise || "",
			description: `Écart de ${ecartTotal.toFixed(0)}% entre le devis le moins cher et le plus cher.`,
			recommandation: "Vérifier la cohérence des prestations incluses.",
		});
	}

	quotes.forEach((q) => {
		const legal = q.data.legalAudit;
		const raw = q.data.rawExtraction;
		const name = raw?.entreprise || "Inconnu";

		if (legal?.healthStatus === "CRITICAL") {
			alertesCritiques.push({
				type: "conformite",
				gravite: "haute",
				devisConcerne: name,
				description: `Santé légale critique : ${legal.lastProcedureType || "Problème BODACC"}`,
				recommandation: "À éviter — risque de défaillance entreprise.",
			});
		}

		if (rgeRelevant && !legal?.isRge) {
			alertesCritiques.push({
				type: "conformite",
				gravite: "moyenne",
				devisConcerne: name,
				description: "Non certifié RGE pour des travaux éligibles aux aides.",
				recommandation: "Inéligible aux aides MaPrimeRénov' / CEE.",
			});
		}

		// Acompte > 30%
		const acomptePercent = raw?.acompte?.percent ?? 0;
		if (acomptePercent > 30) {
			const montantStr =
				raw?.acompte?.montant != null
					? ` (${raw.acompte.montant.toLocaleString("fr-FR")} € TTC)`
					: "";
			alertesCritiques.push({
				type: "conformite",
				gravite: acomptePercent > 50 ? "haute" : "moyenne",
				devisConcerne: name,
				description: `Acompte de ${acomptePercent}%${montantStr} supérieur au plafond recommandé de 30%.`,
				recommandation: "Négocier l'acompte à 30% maximum avant signature.",
			});
		}

		// Remise anormalement élevée
		const remisePercent = raw?.remise?.percent ?? 0;
		if (remisePercent > 30) {
			alertesCritiques.push({
				type: "incoherence",
				gravite: "moyenne",
				devisConcerne: name,
				description: `Remise de ${remisePercent}% anormalement élevée — risque de vente agressive.`,
				recommandation:
					"Vérifier que le prix avant remise n'est pas artificiellement gonflé.",
			});
		}

		// Devis expiré
		if (raw?.expirationDate && new Date(raw.expirationDate) < new Date()) {
			alertesCritiques.push({
				type: "conformite",
				gravite: "moyenne",
				devisConcerne: name,
				description: `Devis expiré le ${new Date(raw.expirationDate).toLocaleDateString("fr-FR")}.`,
				recommandation:
					"Demander un nouveau devis à jour avant toute signature.",
			});
		}

		// Incohérences détectées par GPT
		for (const inc of raw?.incoherences ?? []) {
			alertesCritiques.push({
				type: "incoherence",
				gravite: "moyenne",
				devisConcerne: name,
				description: inc,
				recommandation: "Demander une clarification écrite à l'entreprise.",
			});
		}
	});

	return {
		classementFinal,
		analyseParDevis,
		alertesCritiques,
		syntheseExecutive: `Analyse de ${quotes.length} devis. Écart de prix : ${ecartTotal.toFixed(0)}%.`,
	};
}
