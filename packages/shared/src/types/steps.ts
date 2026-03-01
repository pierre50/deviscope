export type StepScope = "profile" | "project";

export type StepId =
	// === Profile Setup ===
	| "INFO_COLLECT"
	| "QUOTE_COLLECT"
	| "CATEGORY_SELECTION"
	| "SIGN_START"
	| "LOCATION_UPDATE"
	| "ADD_MORE_DETAILS"
	| "PRO_SEARCH_RADIUS"
	| "AFTER_ANALYSIS_HUB"
	| "ADDITIONAL_INFO"
	| "AUTO_TYPE"
	| "AUTO_CARBURANT"
	| "AUTO_BOITE"
	| "AUTO_ANNEE"
	| "AUTO_KM"
	| "DEVIS_ASSOCIATION_FILES"
	| "DEVIS_USER_REMARKS"
	// === Main Navigation ===
	| "LOCATION_CHECK"
	| "START"
	| "DEVIS_START"
	| "SIMULATION_START"
	| "TRAVAUX"
	| "IMMO"
	| "AUTO"
	| "DEVIS"
	| "ANALYZE_CONFIRM"
	// === Project Details ===
	| "REPARATION_DETAIL"
	| "RENOVATION_DETAIL"
	| "IMMO_DETAIL"
	// === Auto Configuration ===
	| "AUTO_MODELE"
	| "AUTO_MOTORISATION"
	| "AUTO_ANNEE_KM"
	| "AUTO_VIN"
	| "AUTO_CATEGORIE"
	| "AUTO_URGENCE"
	| "AUTO_PIECES"
	| "AUTO_DETAIL"
	// === Quote Management ===
	| "DEVIS_UPLOAD"
	| "DEVIS_QUESTIONS"
	| "DEVIS_COMPARE"
	// === Workflow Completion ===
	| "FINAL_CONFIRM"
	| "LOOP_WAITING"
	| "ANALYZE_DONE"
	// === Travaux - Scope Selection ===
	| "TRAVAUX_START"
	| "REPARATION_START"
	| "RENOVATION_TYPE"
	| "DETAILS_TRAVAUX"
	// === Travaux - Renovation Paths ===
	| "CHOIX_PIECES"
	| "CHOIX_METIER"
	// === Logement - Type Selection ===
	| "TYPE_LOGEMENT"
	// === Logement - Base Configuration (Apartment & House) ===
	| "APPARTEMENT_SURFACE"
	| "APPARTEMENT_PIECES"
	| "APPARTEMENT_METIERS"
	| "MAISON_SURFACE"
	| "MAISON_PIECES"
	| "MAISON_METIERS"
	// === Logement - SDB Configuration ===
	| "APPARTEMENT_SDB_COUNT"
	| "APPARTEMENT_SDB_DETAIL_SURFACE"
	| "APPARTEMENT_SDB_DETAIL_ELEMENTS"
	| "MAISON_SDB_COUNT"
	| "MAISON_SDB_DETAIL_SURFACE"
	| "MAISON_SDB_DETAIL_ELEMENTS"
	| "SDB_COUNT"
	| "SDB_DETAIL_SURFACE"
	| "SDB_DETAIL_ELEMENTS"
	// === Logement - Kitchen ===
	| "APPARTEMENT_CUISINE_SURFACE"
	| "APPARTEMENT_CUISINE_ELEMENTS"
	| "APPARTEMENT_CUISINE_MEUBLES_TYPE"
	| "APPARTEMENT_CUISINE_GAMME"
	| "APPARTEMENT_CUISINE_CONFIG"
	| "APPARTEMENT_CUISINE_ILOT"
	| "MAISON_CUISINE_SURFACE"
	| "MAISON_CUISINE_ELEMENTS"
	| "MAISON_CUISINE_MEUBLES_TYPE"
	| "MAISON_CUISINE_GAMME"
	| "MAISON_CUISINE_CONFIG"
	| "MAISON_CUISINE_ILOT"
	// === Logement - Flooring & Finishes ===
	| "APPARTEMENT_REVETEMENTS"
	| "MAISON_REVETEMENTS"
	// === Logement - HVAC ===
	| "APPARTEMENT_HVAC"
	| "MAISON_HVAC"
	// === Logement - Interior Walls ===
	| "APPARTEMENT_CLOISONS"
	| "MAISON_CLOISONS"
	// === Logement - Electrical ===
	| "APPARTEMENT_ELEC_BASE"
	| "APPARTEMENT_ELEC_BESOINS"
	| "MAISON_ELEC_BASE"
	| "MAISON_ELEC_BESOINS"
	// === Logement - Demolition ===
	| "APPARTEMENT_DEMOLITION"
	| "MAISON_DEMOLITION"
	// === Logement - Insulation & Energy ===
	| "APPARTEMENT_ISOLATION"
	| "MAISON_ISOLATION"
	// === Logement - Windows & Doors ===
	| "APPARTEMENT_MENUISERIE"
	| "MAISON_MENUISERIE"
	// === Logement - Plumbing & Water ===
	| "APPARTEMENT_PLOMBERIE_TYPE"
	| "APPARTEMENT_CUMULUS_STD"
	| "APPARTEMENT_CUMULUS_PLAT"
	| "MAISON_PLOMBERIE_TYPE"
	| "MAISON_CUMULUS_STD"
	| "MAISON_CUMULUS_PLAT"
	// === Logement - Apartment Specific ===
	| "APPART_ETAGE"
	| "APPART_ASCENSEUR"
	// === Logement - House Specific ===
	| "MAISON_FACADE"
	| "MAISON_FACADE_SURFACE"
	| "MAISON_GARAGE_SURFACE"
	| "MAISON_GARAGE_TRAVAUX";

export type FileType = "images" | "pdfs" | "all";

export type StepInputMode = "text-only" | "file-only" | "mixed" | "none";

export type OptionsMode = "single" | "multiple";

export type ActionStep =
	| "START_ANALYZE"
	| "ARCHIVE_AND_REDIRECT"
	| "SEARCH_PRO";

export type IconName =
	| "Home"
	| "Key"
	| "TrendingUp"
	| "Building2"
	| "Calculator"
	| "FileSearch"
	| "Layers"
	| "PenTool"
	| "Sparkles"
	| "PlusCircle"
	| "MapPin"
	| "Archive"
	| "ArrowRight"
	| "Car"
	| "TreePine"
	| "Laptop"
	| "Check";

export interface LoopConfig {
	counterValueKey?: string;
	loopId: string;
	exitStep?: StepId;
	restartStep?: StepId;
}

export type StepConfigOption = {
	label: string;
	value: string;
	nextStep?: StepId;
	description?: string;
	tag?: string;
	iconName?: IconName;
	actionStep?: ActionStep;
	colorScheme?: "blue" | "purple" | "emerald" | "orange" | "gray";
	condition?: string;
};

export interface ConditionalStep {
	sourceStep: StepId;
	value: string;
	nextStep: StepId;
}

export interface StepConfig {
	placeholder?: string;
	question?: string;
	description?: string;
	inputMode?: StepInputMode;
	uploadSuccessMessage?: string;
	allowedFileTypes?: FileType;
	actionLabel?: string;
	nextStep?: StepId;
	actionStep?: ActionStep;
	conditionalNextSteps?: ConditionalStep[];
	isOptional?: boolean;
	options?: StepConfigOption[];
	optionsMode?: OptionsMode;
	scope?: StepScope;
	loopConfig?: LoopConfig;
	removeAfterUse?: boolean;
}
