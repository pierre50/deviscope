import type {
	AddMessageFn,
	AskStepFn,
	HandleNextFn,
	Message,
	ProjectAnswers,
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
	answers: ProjectAnswers;
	activeGroupId: string;
	path: StepId[];
	loopIndexes: Record<string, number>;
	name: string;
	category: ProjectCategory;

	// Setters
	setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
	setCurrentStep: React.Dispatch<React.SetStateAction<StepId>>;
	setAnswers: React.Dispatch<React.SetStateAction<ProjectAnswers>>;
	setActiveGroupId: React.Dispatch<React.SetStateAction<string>>;
	setPath: React.Dispatch<React.SetStateAction<StepId[]>>;
	setLoopIndexes: React.Dispatch<React.SetStateAction<Record<string, number>>>;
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
		answers: ProjectAnswers;
		messages: Message[];
		path: StepId[];
		loopIndexes: Record<string, number>;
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
	answers: {},
	inputMode: "none",
	isFileAllowed: false,
	isTextAllowed: false,
	activeGroupId: "",
	path: [],
	loopIndexes: {},
	name: "",
	category: "building",
	onReset: () => {},
	setMessages: () => {},
	setCurrentStep: () => {},
	setAnswers: () => {},
	setActiveGroupId: () => {},
	setPath: () => {},
	setLoopIndexes: () => {},
	setName: () => {},
	setCategory: () => {},
	enqueue: () => {},
	onStreamComplete: () => {},
	getChatState: () => ({
		category: "building",
		stepId: "START",
		activeGroupId: "",
		answers: {},
		messages: [],
		path: [],
		loopIndexes: {},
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
