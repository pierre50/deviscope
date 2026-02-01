"use client";

import { useUser } from "@/context/UserContext";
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
	const { profile } = useUser();
	useAutoSync();

	useInitChat();

	return (
		<div className="flex flex-col h-full w-full bg-white overflow-hidden border rounded-[var(--radius)] shadow-xl">
			{!profile && <ChatHeader />}
			<ChatContent preventStartAnalyze={preventStartAnalyze} />
			<ChatInput />
		</div>
	);
};
