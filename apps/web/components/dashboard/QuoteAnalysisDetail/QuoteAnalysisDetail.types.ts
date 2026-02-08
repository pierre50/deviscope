export interface RawExtraction {
	entreprise?: string;
	siret?: string;
	totalTtc?: number;
	totalHt?: number;
	adresse?: string;
	email?: string;
	telephone?: string;
	dateDevis?: string;
	validite?: string;
	numeroDevis?: string;
	delaiExecution?: string;
	conditionsPaiement?: string;
	garanties?: string;
	postes?: Array<{
		label?: string;
		quantite?: number;
		prixUnitaireHt?: number;
		totalHt?: number;
		totalTtc?: number;
	}>;
}

export type LegalAudit = {
	healthStatus?: "OK" | "CRITICAL";
	siretValid?: boolean;
	siretMessage?: string;
	companyName?: string;
	address?: string;
	activityCode?: string;
	creationDate?: string;
	isClosed?: boolean;
	lastProcedureType?: string;
	historique?: Array<{
		type: string;
		date: string;
		daysAgo: number;
	}>;
	insuranceMention?: boolean;
	isRge?: boolean;
	rgeMessage?: string;
	certifications?: Array<{
		qualification: string;
		organisme: string;
		dateDebut: string;
		dateFin: string;
	}>;
	missingLegalFields?: string[];
};

export interface TechnicalAnalysis {
	materialQuality?: string;
	priceFeeling?: string;
	visualSummary?: string;
	strengths?: string[];
	redFlags?: string[];
	missingItems?: string[];
}

export type Verdict = {
	globalScore?: number;
	expertVerdict?: string;
};

export interface CategoryControls {
	category: string;
	availableControls: Record<string, any>;
	detected: Record<string, boolean>;
	missing: Array<{ label: string; obligatoire: boolean }>;
}

export interface QuoteAnalysisProps {
	analysis?: {
		groupId: string;
		data?: {
			rawExtraction?: RawExtraction;
			legalAudit?: LegalAudit;
			technicalAnalysis?: TechnicalAnalysis;
			categoryControls?: CategoryControls;
			verdict?: Verdict;
		};
	};
}
