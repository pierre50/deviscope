export type StepScope = "profile" | "project";

export type StepId =
	| "ASK_FIRSTNAME"
	| "ASK_LASTNAME"
	| "ASK_LOCATION"
	| "START"
	| "TRAVAUX"
	| "REPARATION_DETAIL"
	| "RENOVATION_DETAIL"
	| "IMMO"
	| "IMMO_DETAIL"
	| "AUTO"
	| "AUTO_DETAIL"
	| "DEVIS"
	| "DEVIS_UPLOAD"
	| "DEVIS_QUESTIONS"
	| "DEVIS_COMPARE"
	| "FINAL_CONFIRM"
	| "LOOP_WAITING";

export type FileType = "images" | "pdfs" | "all";

export type StepInputMode = "text-only" | "file-only" | "mixed" | "none";

export type OptionsMode = "single" | "multiple";

export type IconName = "Home" | "Key" | "TrendingUp" | "Building2";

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
	iconName?: IconName;
	colorScheme?: "blue" | "purple" | "emerald" | "orange" | "gray";
};

export interface ConditionalStep {
	sourceStep: StepId;
	value: string;
	nextStep: StepId;
}

export interface StepConfig {
	question: string;
	inputMode?: StepInputMode;
	uploadSuccessMessage?: string;
	allowedFileTypes?: FileType;
	actionLabel?: string;
	nextStep?: StepId;
	conditionalNextSteps?: ConditionalStep[];
	isOptional?: boolean;
	options?: StepConfigOption[];
	optionsMode?: OptionsMode;
	scope?: StepScope;
	loopConfig?: LoopConfig;
}
