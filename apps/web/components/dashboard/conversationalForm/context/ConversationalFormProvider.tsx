"use client";

import type {
	Message,
	Project,
	ProjectAnswers,
	ProjectCategory,
	StepId,
} from "@deviscope/shared";
import type React from "react";
import { useCallback, useContext, useState } from "react";
import { PROJECT_TREE } from "@/config/steps";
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
	const [answers, setAnswers] = useState<ProjectAnswers>(
		initialData?.chatState.answers || {},
	);
	const [activeGroupId, setActiveGroupId] = useState<string>(
		initialData?.chatState.activeGroupId || crypto.randomUUID(),
	);
	const [path, setPath] = useState<StepId[]>(initialData?.chatState.path || []);
	const [loopIndexes, setLoopIndexes] = useState<Record<string, number>>(
		initialData?.chatState.loopIndexes || {},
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
		loopIndexes,
		setLoopIndexes,
		messages,
		setMessages,
		answers,
		setAnswers,
		activeGroupId,
		setActiveGroupId,
		name,
		setName,
		path,
		setPath,
		stepData,
	});

	const getChatState = useCallback(
		() => ({
			category,
			stepId: currentStep,
			activeGroupId,
			answers,
			messages,
			path,
			loopIndexes,
		}),
		[
			category,
			currentStep,
			activeGroupId,
			answers,
			messages,
			path,
			loopIndexes,
		],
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
				answers,
				activeGroupId,
				path,
				loopIndexes,
				name,
				category,
				onReset,
				setMessages,
				setCurrentStep,
				setAnswers,
				setActiveGroupId,
				setPath,
				setLoopIndexes,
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
