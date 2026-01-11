import type { StepId } from "@/config/steps";

export interface Message {
	role: "bot" | "user";
	content?: string;
	options?: any[];
	fileData?: {
		name: string;
		type: string;
		size: number;
		url?: string;
	};
	type?: "text" | "options" | "file";
	stepId?: StepId;
}

export interface UploadedFile {
	file: File;
	id: string;
	uploadedAt: Date;
	status: "pending" | "analyzed";
}

export interface ChatState {
	currentStep: StepId;
	messages: Message[];
	answers: Record<string, any>;
}
