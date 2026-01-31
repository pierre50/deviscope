"use client";

import { ChatContent } from "./components/ChatContent";
import { ChatHeader } from "./components/ChatHeader";
import { ChatInput } from "./components/ChatInput";
import { useAutoSync } from "./hooks/useAutoSync";
import { useInitChat } from "./hooks/useInitChat";

interface ConversationalFormProps {
	preventStartAnalyze?: () => void;
}

export const ConversationalFormContent = ({
	preventStartAnalyze,
}: ConversationalFormProps) => {
	useAutoSync();

	useInitChat();

	return (
		<div className="flex flex-col h-full w-full bg-white overflow-hidden border rounded-md shadow-xl">
			<ChatHeader />
			<ChatContent />
			<ChatInput />
		</div>
	);
};
