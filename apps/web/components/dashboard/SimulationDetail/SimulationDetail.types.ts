import type { AideFinanciere } from "@deviscope/shared";

export interface SimulationProps {
	analysis?: SimulationAnalysis;
}

export interface SimulationAnalysis {
	id?: string;
	data?: SimulationData;
	metadata?: SimulationMetadata;
	rawAnalysis?: any;
	groupId?: string;
}

export interface SimulationData {
	entete?: SimulationHeader;
	expertiseVisuelle?: string;
	conseilsTechniques?: string[];
	scenariosDecouverte?: RiskScenario[];
	metreEstime?: EstimatedMeasurements;
	chiffrage?: FinancialSimulation;
	fiabilite?: ReliabilityInfo;
	aidesFinancieres?: AideFinanciere[];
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
	items: MetreItem[];
	remarque?: string;
}

export interface MetreItem {
	label: string;
	valeur: string;
	precision?: string | null;
	description?: string;
}
export interface FinancialSimulation {
	tva?: number;
	tauxTva?: number;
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
	indice?: number;
	facteursLimitants?: string[];
}

export interface SimulationMetadata {
	domain?: string;
	location?: string;
	analyzedAt?: string;
}
