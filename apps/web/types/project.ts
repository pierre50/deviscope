import type { StepConfigOption, StepId } from "@/config/steps";

export type MessageRole = "user" | "bot" | "assistant";

export type AddMessagePayload = {
	content?: string;
	options?: StepConfigOption[];
	fileData?: FileData;
};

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
		currentStep: StepId;
		messages: Message[];
		answers: ProjectAnswers;
	};
	status?: "pending" | "archived";
}
