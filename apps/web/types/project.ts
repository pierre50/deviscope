import type { StepConfigOption, StepId } from "@/config/steps";

export type MessageRole = "user" | "bot" | "assistant";

export type LoopIndexes = Record<string, number>;

export type AskStepFn = (
	stepId: StepId,
	currentMessages: Message[],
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

export type SyncChatStateFn = (
	stepId: StepId,
	answers: ProjectAnswers,
	messages: Message[],
	path: StepId[],
	loopIndexes: LoopIndexes,
) => void;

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
