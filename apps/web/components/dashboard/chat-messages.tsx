"use client";

import { useEffect, useRef } from "react";
import type { StepId } from "@/config/steps";
import { ChatMessageItem } from "./chat-message-item";

interface ChatMessagesProps {
	messages: any[];
	onSelect?: (nextStep: StepId, label: string, value: string) => void; // On ajoute ça
}

export const ChatMessages = ({ messages, onSelect }: ChatMessagesProps) => {
	const scrollRef = useRef<HTMLDivElement>(null);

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
			{messages.map((msg, i) => {
				const isLast = i === messages.length - 1;

				if (msg.type === "options" && !isLast) {
					return null;
				}

				return (
					<ChatMessageItem
						key={i}
						role={msg.role}
						content={msg.content}
						type={msg.type}
						fileData={msg.fileData}
						options={msg.options}
						onSelect={onSelect}
					/>
				);
			})}
		</div>
	);
};
