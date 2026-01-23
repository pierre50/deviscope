import type { ProjectCategory, SireneCompany } from "@deviscope/shared";

export function normalizeQuoteResult(
	category: ProjectCategory,
	extracted: any,
	reportMarkdown?: string,
	companyInfo?: SireneCompany | null,
) {
	// 🔧 Formater les postes pour le tableau front
	const detailsGeneraux = (extracted.extraction?.postes || []).map(
		(poste: any) => ({
			item: poste.label || "Poste non identifié",
			remarque: poste.description || poste.details || "—",
			estimationPaliers: poste.total_ttc
				? `${poste.total_ttc.toLocaleString("fr-FR")} €`
				: poste.prix_unitaire_ht
					? `${poste.prix_unitaire_ht.toLocaleString("fr-FR")} € × ${poste.quantite || 1}`
					: "Non chiffré",
		}),
	);

	// 📊 Calculer l'indice de confiance
	const confidenceIndex = calculateConfidence(extracted, companyInfo);

	// 🗄️ Données brutes pour la DB (optionnel mais utile)
	const rawAnalysis = {
		devisInfo: {
			entreprise: extracted.extraction?.entreprise || "Non renseigné",
			siret: extracted.extraction?.siret || "Non renseigné",
			adresse: extracted.extraction?.adresse || "Non renseigné",
			email: extracted.extraction?.email || null,
			telephone: extracted.extraction?.telephone || null,
			totalTtc: extracted.extraction?.total_ttc || 0,
			totalHt: extracted.extraction?.total_ht || 0,
			tva: extracted.extraction?.tva || 0,
			tauxTva: extracted.extraction?.taux_tva || null,
			dateDevis: extracted.extraction?.date_devis || null,
			numeroDevis: extracted.extraction?.numero_devis || null,
			validite: extracted.extraction?.validite || "Non précisé",
			postes: extracted.extraction?.postes || [],
			conditionsPaiement: extracted.extraction?.conditions_paiement || null,
			delaiExecution: extracted.extraction?.delai_execution || null,
			garanties: extracted.extraction?.garanties || null,
		},
		legalAudit: {
			siretValid: extracted.legalAudit?.siretValid || false,
			siretMessage: extracted.legalAudit?.siretMessage || "Non vérifié",
			insuranceMention: extracted.legalAudit?.insuranceMention || false,
			missingLegalFields: extracted.legalAudit?.missingLegalFields || [],
			conformite: extracted.legalAudit?.conformite || "Non évalué",
			companyName: extracted.legalAudit?.companyName || null,
			address: extracted.legalAudit?.address || null,
			activityCode: extracted.legalAudit?.activityCode || null,
			creationDate: extracted.legalAudit?.creationDate || null,
		},
		expertAnalysis: {
			globalScore: extracted.expertAnalysis?.globalScore || 0,
			materialQuality:
				extracted.expertAnalysis?.materialQuality || "Non évalué",
			priceFeeling: extracted.expertAnalysis?.priceFeeling || "Non évalué",
			visualSummary: extracted.expertAnalysis?.visualSummary || null,
			priceRange: extracted.expertAnalysis?.priceRange || null,
			comparisonWithSimulation:
				extracted.expertAnalysis?.comparisonWithSimulation || null,
			missingItems: extracted.expertAnalysis?.missingItems || [],
			redFlags: extracted.expertAnalysis?.redFlags || [],
			strengths: extracted.expertAnalysis?.strengths || [],
			advices: extracted.expertAnalysis?.advices || [],
		},
		expertVerdict: extracted.expertVerdict || "Analyse non disponible",
	};

	// 📦 Structure pour le front (ExpertiseDetail)
	const data = {
		category,
		devisInfo: rawAnalysis.devisInfo,
		legalAudit: rawAnalysis.legalAudit,
		expertAnalysis: rawAnalysis.expertAnalysis,
		expertVerdict: rawAnalysis.expertVerdict,
		reportMarkdown: reportMarkdown || "Rapport non généré",

		expertiseVisuelle: extracted.expertAnalysis?.visualSummary || "",
		devisMarkdown: reportMarkdown || "Rapport non généré",
		conseilsTechniques: extracted.expertAnalysis?.advices || [],
		chiffrage: {
			totalTtcProbable: extracted.extraction?.total_ttc || 0,
			fourchetteEstimation: extracted.expertAnalysis?.priceRange || {
				min: extracted.extraction?.total_ttc || 0,
				max: extracted.extraction?.total_ttc || 0,
			},
			detailsGeneraux,
		},
	};

	const metadata = {
		domain: category,
		location: extracted.extraction?.postalCode || "Non renseigné",
		analyzedAt: new Date().toISOString(),
		confidenceIndex,
	};
	return {
		data,
		metadata,
		category,
		rawAnalysis,
	};
}

// 📊 Fonction utilitaire : calculer l'indice de confiance
function calculateConfidence(
	extracted: any,
	companyInfo?: SireneCompany | null,
): number {
	let score = 0.5; // Base 50%

	// +15% si SIRET valide ET entreprise active
	if (
		extracted.legalAudit?.siretValid &&
		companyInfo &&
		!companyInfo.isClosed
	) {
		score += 0.15;
	}

	// +10% si assurance mentionnée
	if (extracted.legalAudit?.insuranceMention) {
		score += 0.1;
	}

	// +10% si devis détaillé (≥ 3 postes)
	if ((extracted.extraction?.postes?.length || 0) >= 3) {
		score += 0.1;
	}

	// +10% si simulation existe et prix cohérent
	if (extracted.expertAnalysis?.comparisonWithSimulation) {
		const diff = Math.abs(
			extracted.expertAnalysis.comparisonWithSimulation.totalDiffPercent || 100,
		);
		if (diff < 15)
			score += 0.1; // Écart < 15%
		else if (diff < 30) score += 0.05; // Écart 15-30%
	}

	// +5% si peu de red flags (≤ 1)
	if ((extracted.expertAnalysis?.redFlags?.length || 0) <= 1) {
		score += 0.05;
	}

	// -20% si entreprise cessée (pénalité lourde)
	if (companyInfo?.isClosed) {
		score -= 0.2;
	}

	// -10% si SIRET invalide ou absent
	if (!extracted.legalAudit?.siretValid) {
		score -= 0.1;
	}

	// -5% par red flag au-delà de 2
	const extraRedFlags = Math.max(
		0,
		(extracted.expertAnalysis?.redFlags?.length || 0) - 2,
	);
	score -= extraRedFlags * 0.05;

	return Math.max(0, Math.min(score, 1)); // Clamp entre 0 et 1
}
