"use client";

import { ChatContent } from "./components/ChatContent";
import { ChatHeader } from "./components/ChatHeader";
import { ChatInput } from "./components/ChatInput";
import { useAnalyzeComplete } from "./hooks/useAnalyzeComplete";
import { useAutoSync } from "./hooks/useAutoSync";
import { useInitChat } from "./hooks/useInitChat";

interface ConversationalFormProps {
	preventStartAnalyze?: () => void;
}

export const ConversationalFormContent = ({
	preventStartAnalyze,
}: ConversationalFormProps) => {
	//useAnalyzeComplete();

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
