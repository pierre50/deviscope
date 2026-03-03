import type {
	AddMessageFn,
	AskStepFn,
	HandleNextFn,
	Message,
	ProjectCategory,
	StepConfig,
	StepId,
	StepInputMode,
	SyncChatStateFn,
} from "@deviscope/shared";
import type React from "react";
import { createContext } from "react";

export type ConversationalFormContextType = {
	// Memo
	stepData: StepConfig;
	inputMode: StepInputMode;
	isFileAllowed: boolean;
	isTextAllowed: boolean;

	// State
	messages: Message[];
	currentStep: StepId;
	activeGroupId: string;
	name: string;
	category: ProjectCategory;

	// Setters
	setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
	setCurrentStep: React.Dispatch<React.SetStateAction<StepId>>;
	setActiveGroupId: React.Dispatch<React.SetStateAction<string>>;
	setName: React.Dispatch<React.SetStateAction<string>>;
	setCategory: React.Dispatch<React.SetStateAction<ProjectCategory>>;

	// Queue
	enqueue: (messages: Message[]) => void;
	onStreamComplete: () => void;

	// Helpers
	getChatState: () => {
		category: ProjectCategory;
		stepId: StepId;
		activeGroupId: string;
		messages: Message[];
	};

	// Func
	onReset: () => void;
	addMessage: AddMessageFn;
	askStep: AskStepFn;
	handleNext: HandleNextFn;
	syncChatState: SyncChatStateFn;
};

export const ConversationalFormContext = createContext<
	ConversationalFormContextType | undefined
>(undefined);

export const fallbackContext: ConversationalFormContextType = {
	messages: [],
	currentStep: "START",
	inputMode: "none",
	isFileAllowed: false,
	isTextAllowed: false,
	activeGroupId: "",
	name: "",
	category: "building",
	onReset: () => {},
	setMessages: () => {},
	setCurrentStep: () => {},
	setActiveGroupId: () => {},
	setName: () => {},
	setCategory: () => {},
	enqueue: () => {},
	onStreamComplete: () => {},
	getChatState: () => ({
		category: "building",
		stepId: "START",
		activeGroupId: "",
		messages: [],
	}),
	stepData: {
		inputMode: "none",
		allowedFileTypes: "all",
		question: "",
	},
	addMessage: () => [],
	askStep: () => {
		throw new Error("ConversationalFormProvider not found");
	},
	handleNext: async () => {
		throw new Error("ConversationalFormProvider not found");
	},
	syncChatState: async () => {
		throw new Error("ConversationalFormProvider not found");
	},
};
