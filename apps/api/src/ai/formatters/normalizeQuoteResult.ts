import type { ProjectCategory } from "@deviscope/shared";

export interface QuoteAnalysisResult {
	data: {
		rawExtraction: {
			entreprise: string;
			siret: string;
			adresse: string;
			email: string | null;
			telephone: string | null;
			totalTtc: number;
			totalHt: number;
			tva: number;
			tauxTva: number | null;
			dateDevis: string | null;
			numeroDevis: string | null;
			validite: string;
			postes: Array<{
				label: string;
				quantite: number;
				unite: string;
				prixUnitaireHt: number;
				totalHt: number;
				tva: number;
				totalTtc: number;
			}>;
			conditionsPaiement: string | null;
			delaiExecution: string | null;
			garanties: string | null;
		};

		legalAudit: {
			healthStatus: "OK" | "CRITICAL";
			siretValid: boolean;
			siretMessage: string;
			companyName: string | null;
			address: string | null;
			activityCode: string | null;
			creationDate: string | null;
			isClosed: boolean;
			lastProcedureType?: string;
			historique?: Array<{
				type: string;
				date: string;
				daysAgo: number;
			}>;
			insuranceMention: boolean;
			missingLegalFields: string[];
			isRge: boolean;
			rgeMessage: string | null;
			certifications: Array<{
				qualification: string;
				organisme: string;
				dateDebut: string;
				dateFin: string;
			}>;
		};

		technicalAnalysis: {
			materialQuality: string;
			priceFeeling: string;
			visualSummary: string;
			strengths: string[];
			redFlags: string[];

			missingItems: string[];
			comparisonWithSimulation?: {
				totalDiff: number;
				totalDiffPercent: number;
				verdict: string;
				itemsComparison?: Array<{
					item: string;
					simulatedMin?: number;
					simulatedMax?: number;
					actual: number;
					verdict: string;
				}>;
				missingInQuote?: string[];
				extraInQuote?: string[];
			};
		};

		categoryControls?: {
			category: string;
			availableControls: Record<string, any>;
			detected: Record<string, boolean>;
			missing: Array<{ label: string; obligatoire: boolean }>;
		};

		verdict: {
			globalScore: number;
			expertVerdict: string;
		};
	};

	metadata: {
		domain: ProjectCategory;
		location: string;
		analyzedAt: string;
		confidenceIndex: number;
	};
}

export function normalizeQuoteResult(
	context: any,
	finalAnalysis: any,
	companyInfo?: any,
): QuoteAnalysisResult {
	const { category, postalCode } = context;
	const now = new Date().toISOString();
	const confidenceIndex = calculateConfidence(finalAnalysis, companyInfo);

	return {
		// 1️⃣ DONNÉES BRUTES
		data: {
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
				dateDevis: finalAnalysis.extraction?.dateDevis || null,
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

			// 2️⃣ DONNÉES LÉGALES VÉRIFIÉES
			legalAudit: {
				healthStatus: finalAnalysis.legalAudit?.healthStatus || "OK",
				siretValid: finalAnalysis.legalAudit?.siretValid || false,
				siretMessage: finalAnalysis.legalAudit?.siretMessage || "Non vérifié",
				companyName:
					finalAnalysis.legalAudit?.companyName || companyInfo?.name || null,
				address:
					finalAnalysis.legalAudit?.address || companyInfo?.fullAddress || null,
				activityCode: companyInfo?.activityCode || null,
				creationDate: companyInfo?.creationDate || null,
				isClosed: companyInfo?.isClosed || false,
				lastProcedureType: finalAnalysis.legalAudit?.lastProcedureType,
				historique: finalAnalysis.legalAudit?.historique,
				insuranceMention: finalAnalysis.legalAudit?.insuranceMention || false,
				missingLegalFields: finalAnalysis.legalAudit?.missingLegalFields || [],
				isRge: finalAnalysis.legalAudit?.isRge || false,
				rgeMessage: finalAnalysis.legalAudit?.rgeMessage || null,
				certifications: finalAnalysis.legalAudit?.certifications || [],
			},

			// 3️⃣ ANALYSE TECHNIQUE DÉTAILLÉE
			technicalAnalysis: {
				materialQuality:
					finalAnalysis.technicalAnalysis?.materialQuality ||
					"Non identifiable",
				priceFeeling:
					finalAnalysis.technicalAnalysis?.priceFeeling || "Non évalué",
				visualSummary: finalAnalysis.technicalAnalysis?.visualSummary || "",
				strengths: finalAnalysis.technicalAnalysis?.strengths || [],
				redFlags: finalAnalysis.technicalAnalysis?.redFlags || [],
				missingItems: finalAnalysis.technicalAnalysis?.missingItems || [],
				comparisonWithSimulation:
					finalAnalysis.technicalAnalysis?.comparisonWithSimulation,
			},

			// 4️⃣ VERDICT FINAL
			verdict: {
				globalScore: finalAnalysis.expertAnalysis?.globalScore || 0,
				expertVerdict: finalAnalysis.expertVerdict || "Analyse non disponible",
			},
			categoryControls: finalAnalysis.categoryControls || undefined,
		},
		// Métadonnées
		metadata: {
			domain: category,
			location: postalCode || "Non renseigné",
			analyzedAt: now,
			confidenceIndex,
		},
	};
}

/**
 * Calcule l'indice de confiance (0-1)
 * Utilisé pour indiquer la fiabilité de l'analyse
 */
function calculateConfidence(finalAnalysis: any, companyInfo?: any): number {
	let score = 0.5; // Base 50%

	// +15% si SIRET valide ET entreprise active
	if (
		finalAnalysis.legalAudit?.siretValid &&
		companyInfo &&
		!companyInfo.isClosed
	) {
		score += 0.15;
	}

	// +10% si assurance mentionnée
	if (finalAnalysis.legalAudit?.insuranceMention) {
		score += 0.1;
	}

	// +10% si devis détaillé (≥ 3 postes)
	if ((finalAnalysis.extraction?.postes?.length || 0) >= 3) {
		score += 0.1;
	}

	// +10% si simulation existe et prix cohérent
	if (finalAnalysis.technicalAnalysis?.comparisonWithSimulation) {
		const diff = Math.abs(
			finalAnalysis.technicalAnalysis.comparisonWithSimulation
				.totalDiffPercent || 100,
		);
		if (diff < 15) score += 0.1;
		else if (diff < 30) score += 0.05;
	}

	// +5% si peu de red flags (≤ 1)
	if ((finalAnalysis.technicalAnalysis?.redFlags?.length || 0) <= 1) {
		score += 0.05;
	}

	// -20% si entreprise cessée
	if (companyInfo?.isClosed) {
		score -= 0.2;
	}

	// -10% si SIRET invalide
	if (!finalAnalysis.legalAudit?.siretValid) {
		score -= 0.1;
	}

	// -5% par red flag au-delà de 2
	const extraRedFlags = Math.max(
		0,
		(finalAnalysis.technicalAnalysis?.redFlags?.length || 0) - 2,
	);
	score -= extraRedFlags * 0.05;

	// -15% si santé légale CRITICAL
	if (finalAnalysis.legalAudit?.healthStatus === "CRITICAL") {
		score -= 0.15;
	}

	// -10% si RÉCIDIVE (plusieurs procédures)
	if ((finalAnalysis.legalAudit?.historique?.length || 0) > 1) {
		score -= 0.1;
	}

	// -5% par procédure supplémentaire (au-delà de 2)
	const extraProcedures = Math.max(
		0,
		(finalAnalysis.legalAudit?.historique?.length || 0) - 2,
	);
	score -= extraProcedures * 0.05;

	return Math.max(0, Math.min(score, 1)); // Clamp 0-1
}
