/**
 * Types atomiques pour la comparaison
 */

export interface FinalRanking {
	rang: number;
	note: number;
	devis: string;
	justification: string;
}

export interface CriticalAlert {
	type: string;
	gravite: "haute" | "moyenne" | "basse" | string;
	description: string;
	devisConcerne: string;
	montantImpacte?: string;
	recommandation?: string;
}

export interface DevisDetailedAnalysis {
	devisId: string;
	entreprise?: string;
	totalHt: number;
	totalTtc: number;
	noteGlobale: number;
	conformite?: {
		delais?: boolean;
		garanties?: boolean;
		assurances?: boolean;
		mentionsLegales?: boolean;
	};
	pointsForts?: string[];
	pointsFaibles?: string[];
}

export interface ComparisonRow {
	poste: string;
	ecartMax?: string;
	alerte?: string;
	[key: string]: any; // Pour les colonnes dynamiques par devis
}

export interface FinalRecommendation {
	devisRecommande?: string;
	raisons?: string[];
	conditions?: string[];
	alternatives?: string;
}

/**
 * Type principal regroupant toutes les données de comparaison
 */
export type AnalysisComparisonData = {
	syntheseExecutive?: string;
	nextSteps?: string[];
	classementFinal?: FinalRanking[];
	alertesCritiques?: CriticalAlert[];
	analyseParDevis?: DevisDetailedAnalysis[];
	tableauComparatif?: ComparisonRow[];
	recommandationFinale?: FinalRecommendation;
};

export interface ComparisonDetailProps {
	analysis?: {
		groupId?: string;
		data?: AnalysisComparisonData;
	};
}
