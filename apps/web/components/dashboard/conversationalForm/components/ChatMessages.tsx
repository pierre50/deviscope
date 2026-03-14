"use client";

import type {
	Message,
	OptionsMode,
	StepConfigOption,
	StepId,
} from "@deviscope/shared";
import { useConversationalForm } from "../context/ConversationalFormProvider";
import { ChatMessageItem } from "./ChatMessageItem";

interface ChatMessagesProps {
	optionsMode?: OptionsMode;
	onSelect?: (option: StepConfigOption) => void;
	onMultipleSelect?: (
		nextStep: StepId | null,
		label: string,
		value: string[],
	) => void;
	onDeleteMessage?: (message: Message) => void;
}

export const ChatMessages = ({
	optionsMode,
	onSelect,
	onMultipleSelect,
	onDeleteMessage,
}: ChatMessagesProps) => {
	const { messages, activeGroupId } = useConversationalForm();

	return (
		<div className="p-6 space-y-6">
			{messages.map((message, index) => {
				const isLast = index === messages.length - 1;

				if (message.type === "options" && !isLast) {
					return null;
				}

				return (
					<ChatMessageItem
						key={message.id}
						isLast={isLast}
						optionsMode={optionsMode}
						activeGroupId={activeGroupId}
						{...message}
						onDeleteMessage={() => onDeleteMessage?.(message)}
						onSelect={onSelect}
						onMultipleSelect={onMultipleSelect}
					/>
				);
			})}
		</div>
	);
};
