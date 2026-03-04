export namespace QuoteAnalysis {
	export interface Poste {
		label: string;
		quantite: number;
		unite?: string;
		prixUnitaireHt: number;
		totalHt: number;
		tva?: number;
		totalTtc: number;
	}
	export interface RawExtraction {
		entreprise: string;
		siret: string;
		adresse: string;
		email: string | null;
		telephone: string | null;
		tva?: number | null;
		tauxTva?: number | null;
		totalTtc: number;
		totalHt: number;
		dateDevis: string | null;
		numeroDevis: string | null;
		validite?: string;
		postes: Poste[];
		conditionsPaiement: string | null;
		delaiExecution: string | null;
		garanties: string | null;
	}

	export type LegalAudit = {
		siret: string | null;
		healthStatus: "OK" | "CRITICAL";
		siretValid: boolean;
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
		assurances?: Array<{
			type: string;
			assureur: string | null;
			numeroPolice: string | null;
			validiteJusquau: string | null;
		}>;
		isRge: boolean;
		rgeMessage: string | null;
		certifications: Array<{
			qualification: string;
			organisme: string;
			dateDebut: string;
			dateFin: string;
		}>;
	};

	export interface TechnicalAnalysis {
		materialQuality: string;
		priceFeeling: string;
		visualSummary: string;
		strengths: string[];
		redFlags: string[];
		missingItems: string[];
	}

	export type Verdict = {
		globalScore: number;
		expertVerdict: string;
	};

	export interface CategoryControls {
		category: string;
		detected: Record<string, boolean>;
		missing: Array<{ label: string; obligatoire: boolean }>;
	}

	export interface Data {
		entete?: {
			titre: string;
		};
		classification?: {
			intent: "REPARATION" | "PROJET";
			standing: "LUXE" | "STANDARD" | "BAS";
			complexity: "simple" | "moyenne" | "complexe";
			activeWorkTypes: Array<{
				workType: string;
				confidence: number;
				pourcentage: number;
			}>;
		};
		rawExtraction: RawExtraction;
		legalAudit: LegalAudit;
		technicalAnalysis: TechnicalAnalysis;
		categoryControls?: CategoryControls;
		verdict: Verdict;
	}

	export interface Result {
		data?: Data;
		metadata?: {
			generatedAt: string;
			fullPrompt: { system: string; user: string };
			version: string;
		};
		userError?: string;
	}
}
