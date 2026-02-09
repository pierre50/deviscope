export interface SimulationProps {
	analysis?: SimulationAnalysis;
}

export interface SimulationAnalysis {
	id?: string;
	data?: SimulationData;
	metadata?: SimulationMetadata;
	rawAnalysis?: any;
}

export interface SimulationData {
	entete?: SimulationHeader;
	expertiseVisuelle?: string;
	devisMarkdown?: string;
	conseilsTechniques?: string[];
	scenariosDecouverte?: RiskScenario[];
	metreEstime?: EstimatedMeasurements;
	chiffrage?: FinancialSimulation;
	fiabilite?: ReliabilityInfo;
}

// --- Sous-sections ---

export interface SimulationHeader {
	titreMetier?: string;
	localisationStylisee?: string;
	syntheseProjet?: string;
}

export interface RiskScenario {
	risque?: string;
	impact?: string;
	probabilite?: string;
	causeProbable?: string;
	impactBudgetaire?: string;
}

export interface EstimatedMeasurements {
	surfaceM2?: string;
	lineaireMl?: string;
	volumeM3?: string;
	margePerte?: string;
}

export interface FinancialSimulation {
	tva?: number;
	totalHtProbable?: number;
	totalTtcProbable?: number;
	fourchetteEstimation?: PriceRange;
	detailsGeneraux?: SimulationItem[];
}

export interface PriceRange {
	min?: number;
	max?: number;
}

export interface SimulationItem {
	item?: string;
	quantite?: string;
	remarque?: string;
	totalHt?: string;
	fournitures?: string;
	tauxHoraire?: string;
	tempsEstime?: string;
	estimationPaliers?: string;
}

export interface ReliabilityInfo {
	indice?: number; // Score de 0 à 10 ou 0 à 100
	facteursLimitants?: string[];
}

export interface SimulationMetadata {
	domain?: string;
	location?: string;
	analyzedAt?: string;
	confidenceIndex?: number;
}
