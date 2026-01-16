"use client";

import { useEffect, useRef } from "react";
import type { OptionsMode, StepId } from "@/config/steps";
import type { Message } from "@/types/project";
import { ChatMessageItem } from "./chat-message-item";

interface ChatMessagesProps {
	messages: Message[];
	optionsMode?: OptionsMode;
	onSelect?: (nextStep: StepId | null, label: string, value: string) => void;
}

export const ChatMessages = ({
	messages,
	optionsMode,
	onSelect,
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
						{...message}
						onSelect={onSelect}
					/>
				);
			})}
		</div>
	);
};
