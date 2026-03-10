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

export type AskStepFn = (
	stepId: StepId,
	currentMessages: Message[],
	context: {
		groupId: string;
	},
) => Message[];

export type HandleNextFn = (
	nextStep?: StepId,
	params?: {
		messages?: Message[];
	},
) => void;

export interface SyncChatStateParams {
	stepId: StepId;
	activeGroupId: string;
}

export type PreventStartAnalyzeFn = (
	project: Partial<Project>,
	files: ProjectFile[],
) => void;

export type SyncChatStateFn = (params: SyncChatStateParams) => void;

export type AddMessageFn = (
	role: MessageRole,
	payload: Partial<Message>,
	type?: Message["type"],
) => Message[];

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
	value?: string;
	uploading?: boolean;
	fileData?: FileData;
	fromOptions?: boolean;
	groupId: string;
	removeAfterUse?: boolean;
	metadata?: any;
	isStreaming?: boolean;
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

export type AnalyseProjectBody = {
	type: ProjectAnalysisType;
	currentStep: StepId;
	activeGroupId: string;
	autoComparison: boolean;
};

export type ProjectJob = {
	id: string;
	jobId: string;
	progress: number;
	status: string;
	result: ProjectJobResult;
	messages: Message[];
};

export interface UpdateProjectBody {
	name?: string;
	zipCode?: string;
	currentStep?: StepId;
	activeGroupId?: string;
	status?: "pending" | "archived";
}

export interface CreateProjectBody {
	zipCode?: string;
	currentStep?: StepId;
	activeGroupId?: string;
	messages?: Message[];
	files?: ProjectFile[];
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
	currentStep: StepId;
	activeGroupId: string;
	status?: "pending" | "archived";
	activeJobs?: ProjectJob[];
	zipCode?: string;
	userId?: string;
	sessionId?: string;
}

export type ProjectListItem = Pick<
	Project,
	"id" | "status" | "createdAt" | "updatedAt" | "name" | "currentStep"
>;

export type AnalysisData =
	| QuoteAnalysis.Data
	| SimulationAnalysis.Data
	| ComparisonAnalysis.Data
	| { userError: string };

export interface ProjectAnalysis<T = AnalysisData> {
	id: string;
	type: ProjectAnalysisType;
	data: T;
	metadata?: any;
	groupId: string;
	createdAt: string;
	feedbackRating: 0 | 1;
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

export interface ComparisonContext {
	quotes: ProjectAnalysis<QuoteAnalysis.Data>[];
}

export type ProjectJobResult = {
	analysis?: ProjectAnalysis;
	autoComparison?: ComparisonContext;
	userError?: string;
	updatedName?: string;
	nextStepId?: StepId;
};

export interface AIContext {
	postalCode?: string;
	history?: string;
	simulation?: ProjectAnalysis<SimulationAnalysis.Data> | null;
	files?: ExtractedContent[];
	quotes?: ProjectAnalysis<QuoteAnalysis.Data>[];
	projectId: string;
	activeGroupId: string;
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
