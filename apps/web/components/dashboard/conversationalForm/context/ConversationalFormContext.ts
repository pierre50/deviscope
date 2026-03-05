import type {
	AddMessageFn,
	AskStepFn,
	HandleNextFn,
	Message,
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

	// Setters
	setMessages: (messages: Message[]) => void;
	setCurrentStep: React.Dispatch<React.SetStateAction<StepId>>;
	setActiveGroupId: React.Dispatch<React.SetStateAction<string>>;

	// Queue
	enqueue: (messages: Message[]) => void;
	onStreamComplete: () => void;
	waitForQueue: () => Promise<void>;
	isQueueBusy: boolean;
	markJobCompleted: () => void;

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
	onReset: () => {},
	setMessages: () => {},
	setCurrentStep: () => {},
	setActiveGroupId: () => {},
	enqueue: () => {},
	onStreamComplete: () => {},
	waitForQueue: () => Promise.resolve(),
	markJobCompleted: () => {},
	isQueueBusy: false,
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
