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
	items: MetreItem[]; // Le tableau d'objets (obligatoire pour boucler)
	remarque?: string; // La mention globale (ex: "Perte 10%")
}

export interface MetreItem {
	label: string; // ex: "Surface sol"
	valeur: string; // ex: "12 m²"
	precision?: string | null; // ex: "± 1 m²"
	description?: string; // ex: "Analyse carrelage existant"
}
export interface FinancialSimulation {
	tva?: number; // Le montant en €
	tauxTva?: number; // Le coefficient (ex: 0.055)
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
	confidenceIndex?: number;
}
