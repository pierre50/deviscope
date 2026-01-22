import type { ProjectCategory } from "@deviscope/shared";

export function normalizeQuoteResult(
	category: ProjectCategory,
	extracted: any,
	reportMarkdown: string,
) {
	return {
		category,
		devisInfo: {
			entreprise: extracted.extraction?.entreprise || "Non renseigné",
			siret: extracted.extraction?.siret || "Non renseigné",
			adresse: extracted.extraction?.adresse || "Non renseigné",
			totalTtc: extracted.extraction?.total_ttc || 0,
			totalHt: extracted.extraction?.total_ht || 0,
			tva: extracted.extraction?.tva || 0,
			dateDevis: extracted.extraction?.date_devis || null,
			validite: extracted.extraction?.validite || "Non précisé",
			postes: extracted.extraction?.postes || [],
		},
		legalAudit: extracted.legalAudit,
		expertAnalysis: extracted.expertAnalysis,
		expertVerdict: extracted.expertVerdict,
		reportMarkdown,
	};
}
