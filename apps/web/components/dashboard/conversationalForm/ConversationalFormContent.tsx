"use client";

import type { PreventStartAnalyzeFn } from "@deviscope/shared";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";
import { ChatContent } from "./components/ChatContent";
import { ChatInput } from "./components/ChatInput";
import { useInitChat } from "./hooks/useInitChat";

interface ConversationalFormProps {
	preventStartAnalyze?: PreventStartAnalyzeFn;
	className?: string;
}

export const ConversationalFormContent = ({
	preventStartAnalyze,
	className,
}: ConversationalFormProps) => {
	useInitChat();

	return (
		<Card
			className={cn(
				"overflow-hidden flex flex-col h-full text-left",
				className,
			)}
		>
			<ChatContent preventStartAnalyze={preventStartAnalyze} />
			<ChatInput />
		</Card>
	);
};
