import type { StepConfigOption, StepId } from "./steps";

export type MessageRole = "user" | "bot" | "assistant";

export type LoopIndexes = Record<string, number>;

export type AskStepFn = (
	stepId: StepId,
	currentMessages: Message[],
	answers: ProjectAnswers,
	indexes?: LoopIndexes,
) => Message[];

export type HandleNextFn = (
	nextStep?: StepId,
	label?: string,
	value?: string,
	showInChat?: boolean,
) => void;

export type AddMessagePayload = {
	content?: string;
	options?: StepConfigOption[];
	fileData?: FileData;
};

export interface SyncChatStateParams {
	stepId: StepId;
	answers: ProjectAnswers;
	messages: Message[];
	path: StepId[];
	name?: string;
	loopIndexes: LoopIndexes;
}

export type SyncChatStateFn = (params: SyncChatStateParams) => void;

export type AddMessageFn = (
	role: MessageRole,
	payload: AddMessagePayload,
	type?: Message["type"],
) => void;

export interface ProjectAnswers {
	[stepId: string]: string[];
}

export interface FileData {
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
	fileData?: FileData;
}

export interface ProjectFile {
	id: string;
	name: string;
	url: string;
	type: string;
	size: number;
	status?: "pending" | "success" | "uploading" | "error";
	category?: string;
	createdAt: string;
	updatedAt?: string;
	file?: File;
}

export interface Project {
	id: string;
	name: string;
	files: ProjectFile[];
	category: string;
	createdAt: string;
	updatedAt?: string;
	totalAmount?: number;
	chatState: {
		path: StepId[];
		currentStep: StepId;
		messages: Message[];
		answers: ProjectAnswers;
		loopIndexes: LoopIndexes;
	};
	status?: "pending" | "archived";
}

export type ProjectListItem = Pick<
	Project,
	"id" | "status" | "createdAt" | "name"
>;

/* NOT USED YES GOTTA BE THE ANALYSIS RESULT 
interface ProjectAnalysis {
  type: 'SIMULATION' | 'QUOTE_ANALYSIS' | 'COMPARISON';
  summary: string; // Le texte court pour le header
  details: {
    items: Array<{
      label: string;
      price: number;
      isOverpriced: boolean; // Comparaison avec prix marché
      comment: string;
    }>;
    totalHT: number;
    pointsOfVigilance: string[];
    missingItems: string[]; // Ce qui manque (ex: décennale)
  };
}*/
