import type { ComparisonAnalysis } from "./analysis/comparison/index.js";
import type { QuoteAnalysis } from "./analysis/quote/index.js";
import type { SimulationAnalysis } from "./analysis/simulation/index.js";
import type { StepConfigOption, StepId } from "./steps";

export type MessageRole = "user" | "bot" | "assistant";

export type ProjectCategory = "building" | "auto" | "garden" | "it";

export type ProjectAnalysisType =
	| "simulation"
	| "quote_analysis"
	| "comparison";

export type LoopIndexes = Record<string, number>;

export type AskStepFn = (
	stepId: StepId,
	currentMessages: Message[],
	context: {
		answers: ProjectAnswers;
		groupId: string;
		loopIndexes?: LoopIndexes;
	},
) => Message[];

export type HandleNextFn = (
	nextStep?: StepId,
	params?: {
		label?: string;
		value?: string;
		hideInChat?: boolean;
		fromOptions?: boolean;
		messages?: Message[];
		answers?: ProjectAnswers;
		name?: string;
	},
) => void;

export type AddMessagePayload = {
	content?: string;
	options?: StepConfigOption[];
	fileData?: FileData;
};

export interface SyncChatStateParams {
	zipCode?: string;
	stepId: StepId;
	answers: ProjectAnswers;
	messages: Message[];
	activeGroupId: string;
	path: StepId[];
	name?: string;
	category: ProjectCategory;
	loopIndexes: LoopIndexes;
}

export type PreventStartAnalyzeFn = (
	project: Partial<Project>,
	files: ProjectFile[],
) => void;

export type SyncChatStateFn = (params: SyncChatStateParams) => void;

export type AddMessageFn = (
	role: MessageRole,
	payload: AddMessagePayload,
	type?: Message["type"],
) => Message[];

export interface ProjectGroupAnswers {
	[stepId: string]: string[];
}

export interface ProjectAnswers {
	[groupId: string]: ProjectGroupAnswers;
}
export interface FileData {
	id: string;
	name: string;
	url: string;
	type: string;
	size?: number;
}

export interface Message {
	id: string;
	role: MessageRole;
	content?: string;
	description?: string;
	type?: "text" | "file" | "options" | "system";
	options?: StepConfigOption[];
	createdAt?: string;
	stepId: StepId;
	uploading?: boolean;
	fileData?: FileData;
	groupId: string;
	removeAfterUse?: boolean;
	metadata?: any;
}

export interface ProjectFile {
	id: string;
	name: string;
	url: string;
	type: string;
	size: number;
	status?: "pending" | "success" | "uploading" | "error";
	category?: string;
	groupId: string;
	createdAt: string;
	updatedAt?: string;
	file?: File;
}

export interface ChatState {
	path: StepId[];
	currentStep: StepId;
	messages: Message[];
	activeGroupId: string;
	answers: ProjectAnswers;
	loopIndexes: LoopIndexes;
}

export type AnalyseProjectBody = {
	type: ProjectAnalysisType;
	category: ProjectCategory;
	chatState: ChatState;
};

export type ProjectJob = {
	id: string;
	jobId: string;
	progress: number;
	status: string;
	result: ProjectJobResult;
	processedAt?: Date;
};

export interface UpdateProjectBody {
	name?: string;
	zipCode?: string;
	category?: ProjectCategory;
	chatState?: ChatState;
	status?: "pending" | "archived";
}

export interface CreateProjectBody {
	category?: ProjectCategory;
	name?: string;
	chatState: Partial<ChatState>;
	files?: ProjectFile[];
	zipCode?: string;
}

export interface Project {
	id: string;
	name: string;
	files: ProjectFile[];
	isManualName: boolean;
	category: ProjectCategory;
	createdAt: string;
	updatedAt?: string;
	totalAmount?: number;
	chatState: ChatState;
	status?: "pending" | "archived";
	activeJobs?: ProjectJob[];
	zipCode?: string;
}

export type ProjectListItem = Pick<
	Project,
	"id" | "status" | "createdAt" | "name"
>;

export type AnalysisData =
	| QuoteAnalysis.Data
	| SimulationAnalysis.Data
	| ComparisonAnalysis.Data;

export interface ProjectAnalysis<T = AnalysisData> {
	id: string;
	type: ProjectAnalysisType;
	data: T;
	metadata?: any;
	groupId: string;
	createdAt: string;
}

export interface AIHistoryItem {
	step: string;
	question: string;
	answer: string;
}

export type ExtractedText = {
	type: "text";
	value: string;
};

export type ExtractedImage = {
	type: "image_url";
	value: string;
	mimeType: string;
};

export type ExtractedContent = ExtractedImage | ExtractedText;

export interface SimulationContext {
	pastAnalyses: ProjectAnalysis[];
}

export interface QuoteAnalysisContext {
	simulationResult: ProjectAnalysis | null;
}

export interface ComparisonContext {
	quotes: ProjectAnalysis[];
}

export type ProjectJobResult = {
	analysis: ProjectAnalysis;
	autoComparison?: ComparisonContext;
	userError: string;
	updatedName?: string;
};

export interface AIContext {
	postalCode?: string;
	history?: string;
	simulation?: ProjectAnalysis<SimulationAnalysis.Data> | null;
	files?: ExtractedContent[];
	category: ProjectCategory;
	quotes?: ProjectAnalysis<QuoteAnalysis.Data>[];
}

export type AIImageContent = {
	type: "image_url";
	image_url: {
		url: string;
		detail?: "high" | "low" | "auto";
	};
};

export type AIMessage =
	| { role: "system" | "assistant"; content: string }
	| { role: "user"; content: AIContent };

export type AIContent =
	| string
	| Array<{ type: "text"; text: string } | AIImageContent>;

export interface SireneCompany {
	siret: string;
	name: string;
	activityCode: string;
	fullAddress: string;
	isClosed: boolean;
	creationDate: string;
}
