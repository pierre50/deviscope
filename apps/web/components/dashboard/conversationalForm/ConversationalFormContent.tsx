"use client";

import type { PreventStartAnalyzeFn } from "@deviscope/shared";
import { Card } from "@/components/ui/Card";
import { useUser } from "@/context/UserContext";
import { cn } from "@/lib/utils";
import { ChatContent } from "./components/ChatContent";
import { ChatHeader } from "./components/ChatHeader";
import { ChatInput } from "./components/ChatInput";
import { useAutoSync } from "./hooks/useAutoSync";
import { useInitChat } from "./hooks/useInitChat";

interface ConversationalFormProps {
	preventStartAnalyze?: PreventStartAnalyzeFn;
	className?: string;
}

export const ConversationalFormContent = ({
	preventStartAnalyze,
	className,
}: ConversationalFormProps) => {
	const { profile } = useUser();
	useAutoSync();

	useInitChat();

	return (
		<Card className={cn("overflow-hidden flex flex-col h-full", className)}>
			{!profile && <ChatHeader />}
			<ChatContent preventStartAnalyze={preventStartAnalyze} />
			<ChatInput />
		</Card>
	);
};
