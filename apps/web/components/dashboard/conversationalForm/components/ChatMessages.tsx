"use client";

import type {
	Message,
	OptionsMode,
	StepConfigOption,
	StepId,
} from "@deviscope/shared";
import { useEffect, useRef } from "react";
import { ChatMessageItem } from "./ChatMessageItem";

interface ChatMessagesProps {
	activeGroupId: string;
	messages: Message[];
	optionsMode?: OptionsMode;
	onSaveEdit: (messageId: string, newContent: any, stepId: StepId) => void;
	onSelect?: (option: StepConfigOption) => void;
	onMultipleSelect?: (
		nextStep: StepId | null,
		label: string,
		value: any,
	) => void;
}

export const ChatMessages = ({
	messages,
	optionsMode,
	activeGroupId,
	onSelect,
	onSaveEdit,
	onMultipleSelect,
}: ChatMessagesProps) => {
	const scrollRef = useRef<HTMLDivElement>(null);

	// biome-ignore lint/correctness/useExhaustiveDependencies: scroll needs to trigger whenever messages array updates
	useEffect(() => {
		if (scrollRef.current) {
			scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
		}
	}, [messages]);

	return (
		<div
			ref={scrollRef}
			className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/30 scroll-smooth"
		>
			{messages.map((message, i) => {
				const isLast = i === messages.length - 1;

				if (message.type === "options" && !isLast) {
					return null;
				}

				return (
					<ChatMessageItem
						key={message.id}
						optionsMode={optionsMode}
						activeGroupId={activeGroupId}
						{...message}
						onSaveEdit={onSaveEdit}
						onSelect={onSelect}
						onMultipleSelect={onMultipleSelect}
					/>
				);
			})}
		</div>
	);
};
