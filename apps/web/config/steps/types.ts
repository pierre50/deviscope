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

export type IconName = "Home" | "Key" | "TrendingUp" | "Building2";

export type StepConfigOption = {
	label: string;
	value: string;
	nextStep: StepId;
	description?: string;
	iconName?: IconName;
	colorScheme?: "blue" | "purple" | "emerald" | "orange" | "gray";
};

export interface StepConfig {
	question: string;
	inputMode?: StepInputMode;
	uploadSuccessMessage?: string;
	allowedFileTypes?: FileType;
	actionLabel?: string;
	nextStep?: StepId;
	isOptional?: boolean;
	options?: StepConfigOption[];
	scope?: StepScope;
}
