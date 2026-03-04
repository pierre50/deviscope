"use client";

import type { Message, Project, StepId } from "@deviscope/shared";
import type React from "react";
import { useContext, useState } from "react";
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
	const { isAnalyzing, backMessages } = useProject();
	const [messages, setMessages] = useState<Message[]>(backMessages || []);
	const [currentStep, setCurrentStep] = useState<StepId>(
		initialData?.currentStep || "START",
	);
	const [activeGroupId, setActiveGroupId] = useState<string>(
		initialData?.activeGroupId || crypto.randomUUID(),
	);

	const { enqueue, onStreamComplete } = useMessageQueue(setMessages);

	const stepData = PROJECT_TREE[currentStep] || {
		inputMode: "none",
		allowedFileTypes: "all",
		question: "",
	};

	const inputMode = isAnalyzing ? "none" : stepData?.inputMode || "none";
	const isFileAllowed = inputMode === "mixed" || inputMode === "file-only";
	const isTextAllowed = inputMode === "mixed" || inputMode === "text-only";

	const { syncChatState } = useChatSync();

	const { askStep, addMessage, handleNext } = useChatLogic({
		syncChatState,
		currentStep,
		setCurrentStep,
		messages,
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
				askStep,
				addMessage,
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
