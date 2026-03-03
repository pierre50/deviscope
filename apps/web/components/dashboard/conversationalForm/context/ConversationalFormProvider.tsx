"use client";

import type {
	Message,
	Project,
	ProjectCategory,
	StepId,
} from "@deviscope/shared";
import type React from "react";
import { useCallback, useContext, useState } from "react";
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
	const { isAnalyzing } = useProject();
	const [messages, setMessages] = useState<Message[]>(
		initialData?.chatState.messages || [],
	);
	const [currentStep, setCurrentStep] = useState<StepId>(
		initialData?.chatState.currentStep || "START",
	);
	const [activeGroupId, setActiveGroupId] = useState<string>(
		initialData?.chatState.activeGroupId || crypto.randomUUID(),
	);
	const [name, setName] = useState<string>(initialData?.name || "");
	const [category, setCategory] = useState<ProjectCategory>(
		initialData?.category || "building",
	);

	const { enqueue, onStreamComplete, resetQueue } =
		useMessageQueue(setMessages);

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
		category,
		setCategory,
		currentStep,
		setCurrentStep,
		messages,
		setMessages,
		activeGroupId,
		setActiveGroupId,
		name,
		setName,
		stepData,
	});

	const getChatState = useCallback(
		() => ({
			category,
			stepId: currentStep,
			activeGroupId,
			messages,
		}),
		[category, currentStep, activeGroupId, messages],
	);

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
				name,
				category,
				onReset,
				setMessages,
				setCurrentStep,
				setActiveGroupId,
				setName,
				setCategory,
				enqueue,
				onStreamComplete,
				getChatState,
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
