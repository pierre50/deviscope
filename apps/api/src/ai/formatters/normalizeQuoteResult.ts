import type { QuoteAnalysis } from "@deviscope/shared";

function normalizeDate(d: string | null | undefined): string | null {
	if (!d) return null;
	const match = d.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
	if (match?.[1] && match?.[2] && match?.[3]) {
		return `${match[3]}-${match[2]}-${match[1]}`;
	}
	const parsed = new Date(d);
	return Number.isNaN(parsed.getTime())
		? null
		: (parsed.toISOString().split("T")[0] ?? null);
}
export function normalizeQuoteResult(
	finalAnalysis: any,
	fullPrompt: { system: string; user: string },
): QuoteAnalysis.Result {
	const classification = finalAnalysis.classification || {};

	return {
		data: {
			entete: { titre: finalAnalysis.titre },

			classification: {
				intent: classification.intent || "PROJET",
				standing: classification.standing || "STANDARD",
				complexity: classification.complexity || "moyenne",
				activeWorkTypes: (classification.activeWorkTypes || []).map(
					(w: any) => ({
						workType: w.workType || "Inconnu",
						confidence: w.confidence || 0,
						pourcentage: w.pourcentage || 0,
					}),
				),
			},

			rawExtraction: {
				entreprise: finalAnalysis.extraction?.entreprise || "Non renseigné",
				siret: finalAnalysis.extraction?.siret || "Non renseigné",
				adresse: finalAnalysis.extraction?.adresse || "Non renseigné",
				email: finalAnalysis.extraction?.email || null,
				telephone: finalAnalysis.extraction?.telephone || null,
				totalTtc: finalAnalysis.extraction?.totalTtc || 0,
				totalHt: finalAnalysis.extraction?.totalHt || 0,
				tva: finalAnalysis.extraction?.tva || 0,
				tauxTva: finalAnalysis.extraction?.tauxTva || null,
				dateDevis: finalAnalysis.extraction?.dateDevis
					? normalizeDate(finalAnalysis.extraction.dateDevis ?? null)
					: null,
				numeroDevis: finalAnalysis.extraction?.numeroDevis || null,
				validite: finalAnalysis.extraction?.validite || "Non précisé",
				postes: (finalAnalysis.extraction?.postes || []).map((p: any) => ({
					label: p.label || "Poste non identifié",
					quantite: p.quantite || 1,
					unite: p.unite || "unité",
					prixUnitaireHt: p.prixUnitaireHt || 0,
					totalHt: p.totalHt || 0,
					tva: p.tva || 0,
					totalTtc: p.totalTtc || 0,
				})),
				conditionsPaiement:
					finalAnalysis.extraction?.conditionsPaiement || null,
				delaiExecution: finalAnalysis.extraction?.delaiExecution || null,
				garanties: finalAnalysis.extraction?.garanties || null,
			},

			legalAudit: {
				// SIRET officiel validé par Sirene
				siret: finalAnalysis.legalAudit?.siret || null,
				healthStatus: finalAnalysis.legalAudit?.healthStatus || "OK",
				siretValid: finalAnalysis.legalAudit?.siretValid || false,
				companyName: finalAnalysis.legalAudit?.companyName || null,
				address: finalAnalysis.legalAudit?.address || null,
				activityCode: finalAnalysis.legalAudit?.activityCode || null,
				creationDate: finalAnalysis.legalAudit?.creationDate || null,
				isClosed: finalAnalysis.legalAudit?.isClosed || false,
				lastProcedureType: finalAnalysis.legalAudit?.lastProcedureType,
				historique: finalAnalysis.legalAudit?.historique,
				insuranceMention: finalAnalysis.legalAudit?.insuranceMention || false,
				missingLegalFields: finalAnalysis.legalAudit?.missingLegalFields || [],
				// Assurances extraites par GPT-4o depuis le devis
				assurances: (finalAnalysis.legalAudit?.assurances || []).map(
					(a: any) => ({
						type: a.type || "Inconnue",
						assureur: a.assureur || null,
						numeroPolice: a.numeroPolice || null,
						validiteJusquau: a.validiteJusquau || null,
					}),
				),
				isRge: finalAnalysis.legalAudit?.isRge || false,
				rgeMessage: finalAnalysis.legalAudit?.rgeMessage || null,
				certifications: finalAnalysis.legalAudit?.certifications || [],
			},

			technicalAnalysis: {
				materialQuality:
					finalAnalysis.expertAnalysis?.materialQuality || "NON_PRECISÉE",
				priceFeeling:
					finalAnalysis.expertAnalysis?.priceFeeling || "NON_EVALUABLE",
				visualSummary: finalAnalysis.technicalAnalysis?.visualSummary || "",
				strengths: finalAnalysis.expertAnalysis?.strengths || [],
				redFlags: finalAnalysis.expertAnalysis?.redFlags || [],
				missingItems: finalAnalysis.expertAnalysis?.missingItems || [],
			},

			verdict: {
				globalScore: finalAnalysis.expertAnalysis?.globalScore || 0,
				expertVerdict: finalAnalysis.expertVerdict || "Analyse non disponible",
			},

			categoryControls: finalAnalysis.categoryControls
				? {
						category: finalAnalysis.categoryControls.category,
						detected: finalAnalysis.categoryControls.detected || {},
						missing: finalAnalysis.categoryControls.missing || [],
					}
				: undefined,
		},

		metadata: {
			generatedAt: new Date().toISOString(),
			fullPrompt,
			version: "2.2",
		},
	};
}
