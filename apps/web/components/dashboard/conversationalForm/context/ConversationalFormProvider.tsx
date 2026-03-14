"use client";

import type { Message, Project, StepId } from "@deviscope/shared";
import type React from "react";
import { useContext, useRef, useState } from "react";
import { PROJECT_TREE } from "@/config";
import { useProject } from "@/context/project/ProjectProvider";
import {
	ConversationalFormContext,
	fallbackContext,
} from "./ConversationalFormContext";
import { useChatLogic } from "./hooks/useChatLogic";
import { useChatSync } from "./hooks/useChatSync";
import { useMessageQueue } from "./hooks/useMessageQueue";

export function ConversationalFormProvider({
	children,
	onReset,
	initialData,
}: {
	ref?: string;
	onReset: () => void;
	children: React.ReactNode;
	initialData?: Project | null;
}) {
	const { isSimulating, backMessages } = useProject();
	const messagesRef = useRef<Message[]>(backMessages || []);
	const [messages, setMessagesState] = useState<Message[]>(backMessages || []);
	const [currentStep, setCurrentStep] = useState<StepId>(
		initialData?.currentStep || "START",
	);
	const [activeGroupId, setActiveGroupId] = useState<string>(
		initialData?.activeGroupId || crypto.randomUUID(),
	);

	// Setter unifié exposé dans tout le provider
	const setMessages = (newMessages: Message[]) => {
		messagesRef.current = newMessages;
		setMessagesState(newMessages);
	};

	const {
		enqueue,
		onStreamComplete,
		waitForQueue,
		markJobCompleted,
		isQueueBusy,
	} = useMessageQueue(setMessages, messagesRef, backMessages);

	const stepData = PROJECT_TREE[currentStep] || {
		inputMode: "none",
		allowedFileTypes: "all",
		question: "",
	};

	const inputMode = isSimulating ? "none" : stepData?.inputMode || "none";
	const isFileAllowed = inputMode === "mixed" || inputMode === "file-only";
	const isTextAllowed = inputMode === "mixed" || inputMode === "text-only";

	const { syncChatState } = useChatSync();

	const { askStep, addMessage, handleNext } = useChatLogic({
		syncChatState,
		currentStep,
		setCurrentStep,
		messagesRef,
		setMessages,
		activeGroupId,
		setActiveGroupId,
	});

	return (
		<ConversationalFormContext.Provider
			value={{
				inputMode,
				isFileAllowed,
				isTextAllowed,
				stepData,
				messages,
				currentStep,
				activeGroupId,
				onReset,
				setMessages,
				setCurrentStep,
				setActiveGroupId,
				enqueue,
				onStreamComplete,
				waitForQueue,
				isQueueBusy,
				askStep,
				addMessage,
				markJobCompleted,
				handleNext,
				syncChatState,
			}}
		>
			{children}
		</ConversationalFormContext.Provider>
	);
}

export const useConversationalForm = () => {
	const context = useContext(ConversationalFormContext);
	if (!context) {
		return fallbackContext;
	}
	return context;
};
