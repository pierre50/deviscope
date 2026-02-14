"use client";

import { Card } from "@/components/ui/Card";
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
		<Card className="overflow-hidden flex flex-col">
			{!profile && <ChatHeader />}
			<ChatContent preventStartAnalyze={preventStartAnalyze} />
			<ChatInput />
		</Card>
	);
};
