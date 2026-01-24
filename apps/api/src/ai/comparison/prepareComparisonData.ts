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
	alerte?: string;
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
			q.data.devisInfo?.entreprise ||
			"Non renseigné",
		totalHt: q.data.devisInfo?.totalHt || 0,
		totalTtc: q.data.devisInfo?.totalTtc || 0,
		postes: (q.data.devisInfo?.postes || []).map((p) => ({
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
 * Pré-génère les données comparatives avant d'envoyer à l'IA
 */
export function preGenerateComparisonData(
	quotes: ProjectAnalysis[],
	simulation?: ProjectAnalysis | null,
) {
	if (quotes.length === 0) {
		return {
			classementFinal: [],
			analyseParDevis: [],
			alertesCritiques: [],
			syntheseExecutive: "",
			ecartVsSimulation: null,
		};
	}

	// Trier par prix TTC (moins cher en premier = meilleur)
	const sortedByPrice = [...quotes].sort(
		(a, b) =>
			(a.data.devisInfo?.totalTtc || 0) - (b.data.devisInfo?.totalTtc || 0),
	);

	// Calculer les écarts
	const minPrice = sortedByPrice[0]!.data.devisInfo?.totalTtc || 0;
	const maxPrice =
		sortedByPrice[quotes.length - 1]!.data.devisInfo?.totalTtc || 0;
	const ecartTotal = ((maxPrice - minPrice) / minPrice) * 100;

	// 1. CLASSEMENT FINAL (basé sur le prix + expertise)
	const classementFinal = sortedByPrice.map((q, idx) => {
		const devisInfo = q.data.devisInfo;
		const expertise = q.data.expertAnalysis;

		// Note = prix + qualité experte
		const noteExpertise = expertise?.globalScore || 75;
		const noteBase = 10 - idx * 0.5; // Bonus au moins cher
		const note = Math.min(10, (noteExpertise / 10 + noteBase) / 2);

		let justification = "";
		if (idx === 0) {
			justification = `Meilleur prix (${(devisInfo?.totalTtc || 0).toFixed(2)} €). ${expertise?.strengths?.[0] || "Conforme"}`;
		} else {
			const ecartPct = (
				(((devisInfo?.totalTtc || 0) - minPrice) / minPrice) *
				100
			).toFixed(0);
			justification = `Prix ${ecartPct}% plus élevé que le moins cher. ${expertise?.strengths?.[0] || ""}`;
		}

		return {
			rang: idx + 1,
			devis: devisInfo?.entreprise || `Devis ${idx + 1}`,
			note: parseFloat(note.toFixed(1)),
			justification,
		};
	});

	// 2. ANALYSE PAR DEVIS (utilise les données d'expertise)
	const analyseParDevis = quotes.map((q, idx) => {
		const devisInfo = q.data.devisInfo;
		const expertise = q.data.expertAnalysis;
		const legalAudit = q.data.legalAudit;

		// Combine les points forts/faibles d'expertise + analyse
		const pointsForts = [
			...(expertise?.strengths || []),
			...(legalAudit?.siretValid ? ["SIRET vérifié"] : []),
		];

		const pointsFaibles = [
			...(expertise?.missingItems || []),
			...(expertise?.redFlags || []),
			...(legalAudit?.missingLegalFields || []),
		];

		return {
			devisId: `Devis ${idx + 1}`,
			entreprise: devisInfo?.entreprise || `Devis ${idx + 1}`,
			totalHt: devisInfo?.totalHt || 0,
			totalTtc: devisInfo?.totalTtc || 0,
			noteGlobale: expertise?.globalScore ? expertise.globalScore / 10 : 7,
			conformite: {
				mentionsLegales: legalAudit?.conformite?.includes("✅") || false,
				assurances: devisInfo?.garanties ? true : false,
				garanties: devisInfo?.garanties ? true : false,
				delais: devisInfo?.delaiExecution
					? !devisInfo.delaiExecution.includes("Non")
					: false,
			},
			pointsForts: [...new Set(pointsForts)], // Remove duplicates
			pointsFaibles: [...new Set(pointsFaibles)],
		};
	});

	// 3. ALERTES CRITIQUES
	const alertesCritiques: any[] = [];

	// Alerte prix
	if (ecartTotal > 30) {
		const devisCheMoinsCher = sortedByPrice[0]!.data.devisInfo?.entreprise;
		const devisLePlusCher =
			sortedByPrice[quotes.length - 1]!.data.devisInfo?.entreprise;

		alertesCritiques.push({
			type: "prix_anormal",
			gravite: "haute" as const,
			devisConcerne: devisLePlusCher || "",
			description: `Écart de ${ecartTotal.toFixed(0)}% avec ${devisCheMoinsCher}. Vérifier la complétude et la qualité.`,
			montantImpacte: `${(maxPrice - minPrice).toFixed(2)} €`,
			recommandation: `Demander justification des surcoûts avant de choisir`,
		});
	}

	// Alertes conformité
	quotes.forEach((q) => {
		const legalAudit = q.data.legalAudit;
		const devisInfo = q.data.devisInfo;

		if (legalAudit?.missingLegalFields?.length > 0) {
			alertesCritiques.push({
				type: "conformite",
				gravite: "moyenne" as const,
				devisConcerne: devisInfo?.entreprise || "",
				description: `Champs manquants: ${legalAudit.missingLegalFields.join(", ")}`,
				montantImpacte: "",
				recommandation: "Demander les informations manquantes",
			});
		}

		if (!legalAudit?.siretValid) {
			alertesCritiques.push({
				type: "conformite",
				gravite: "moyenne" as const,
				devisConcerne: devisInfo?.entreprise || "",
				description: "SIRET non vérifié ou invalide - Entreprise non trouvée",
				montantImpacte: "",
				recommandation: "Vérifier l'identité de l'entreprise",
			});
		}
	});

	// Alertes red flags
	quotes.forEach((q) => {
		const expertise = q.data.expertAnalysis;
		const devisInfo = q.data.devisInfo;

		if (expertise?.redFlags?.length > 0) {
			expertise.redFlags.forEach((flag) => {
				alertesCritiques.push({
					type: "incoherence",
					gravite: "faible" as const,
					devisConcerne: devisInfo?.entreprise || "",
					description: flag,
					montantImpacte: "",
					recommandation: "À clarifier avec l'entreprise",
				});
			});
		}
	});

	// 4. COMPARAISON AVEC SIMULATION (si disponible)
	let ecartVsSimulation: any = null;
	if (simulation) {
		const simulationPrice = simulation.data?.chiffrage?.totalTtcProbable || 0;
		const simulationMin =
			simulation.data?.chiffrage?.fourchetteEstimation?.min || 0;
		const simulationMax =
			simulation.data?.chiffrage?.fourchetteEstimation?.max || 0;

		const devisConformes: any[] = [];
		const devisDivergents: any[] = [];

		sortedByPrice.forEach((q) => {
			const devisPrice = q.data.devisInfo?.totalTtc || 0;
			const ecart = ((devisPrice - simulationPrice) / simulationPrice) * 100;

			if (Math.abs(ecart) <= 20) {
				devisConformes.push({
					entreprise: q.data.devisInfo?.entreprise || "",
					ecart: ecart.toFixed(0),
					justification:
						ecart >= 0
							? `Prix ${ecart.toFixed(0)}% au-dessus de la simulation (acceptable)`
							: `Prix ${Math.abs(parseFloat(ecart)).toFixed(0)}% en dessous (bon marché)`,
				});
			} else {
				devisDivergents.push({
					entreprise: q.data.devisInfo?.entreprise || "",
					ecart: ecart.toFixed(0),
					raison:
						ecart > 0
							? `Surcoût de ${ecart.toFixed(0)}% - Probable: prestations supplémentaires`
							: `Prix anormalement bas - À clarifier`,
					alerte: ecart > 50,
				});
			}
		});

		// Détecter le devis le plus proche
		const devisLesPlusProches = sortedByPrice.map((q) => ({
			entreprise: q.data.devisInfo?.entreprise || "",
			ecart: Math.abs(
				((q.data.devisInfo?.totalTtc || 0) - simulationPrice) / simulationPrice,
			),
		}));
		const devisLePlusProche = devisLesPlusProches.sort(
			(a, b) => a.ecart - b.ecart,
		)[0];

		ecartVsSimulation = {
			devisLePlusProche: devisLePlusProche?.entreprise || "",
			simulationEstimee: simulationPrice.toFixed(2),
			fourchetteSimulation: `${simulationMin.toFixed(2)} € - ${simulationMax.toFixed(2)} €`,
			ecartMoyen: (
				(sortedByPrice.reduce(
					(acc, q) =>
						acc +
						Math.abs(
							((q.data.devisInfo?.totalTtc || 0) - simulationPrice) /
								simulationPrice,
						),
					0,
				) /
					sortedByPrice.length) *
				100
			).toFixed(0),
			devisConformes,
			devisDivergents,
		};

		// Ajouter alertes si écarts importants vs simulation
		devisDivergents.forEach((d: any) => {
			if (d.alerte) {
				alertesCritiques.push({
					type: "prix_anormal",
					gravite: "haute" as const,
					devisConcerne: d.entreprise,
					description: `${d.raison} - Écart de ${d.ecart}% vs simulation estimée`,
					montantImpacte: "",
					recommandation: "Demander justification avant de procéder",
				});
			}
		});
	}

	// 5. SYNTHÈSE EXÉCUTIVE
	let syntheseExecutive = `${quotes.length} devis analysés pour ${minPrice.toFixed(2)} € à ${maxPrice.toFixed(2)} € (écart ${ecartTotal.toFixed(0)}%). ${sortedByPrice[0]!.data.devisInfo?.entreprise} propose le meilleur prix. Tous les devis présentent une bonne qualité mais avec des différences d'exhaustivité.`;

	if (simulation && ecartVsSimulation) {
		syntheseExecutive += ` La simulation estimait ${ecartVsSimulation.simulationEstimee} €. Le devis le plus proche est ${ecartVsSimulation.devisLePlusProche}.`;
	}

	return {
		classementFinal,
		analyseParDevis,
		alertesCritiques,
		syntheseExecutive,
		ecartVsSimulation,
	};
}
