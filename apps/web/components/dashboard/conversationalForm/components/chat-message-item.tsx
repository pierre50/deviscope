"use client";

import ReactMarkdown from "react-markdown";
import type { OptionsMode, StepId } from "@/config/steps";
import { cn } from "@/lib/utils";
import type { Message } from "@/types/project";
import { ChatOptions } from "./chat-options";
import { FilePreview } from "../../file-preview";

interface ChatMessageItemProps extends Message {
	optionsMode?: OptionsMode;
	onSelect?: (nextStep: StepId | null, label: string, value: string) => void;
}

export const ChatMessageItem = ({
	role,
	content,
	description,
	optionsMode,
	type,
	options,
	fileData,
	onSelect,
}: ChatMessageItemProps) => {
	return (
		<div
			className={cn(
				"flex animate-in fade-in slide-in-from-bottom-1 duration-300",
				role === "user" ? "justify-end" : "justify-start",
			)}
		>
			{type === "options" && options && onSelect ? (
				<div className="w-full max-w-[85%]">
					<ChatOptions
						options={options}
						mode={optionsMode}
						onSelect={onSelect}
					/>
				</div>
			) : type === "file" && fileData ? (
				<div className="max-w-[85%]">
					<FilePreview fileData={fileData} showLabel />
				</div>
			) : (
				<div
					className={cn(
						"max-w-[85%] p-4 rounded-2xl text-sm shadow-sm",
						role === "user"
							? "bg-black text-white rounded-tr-none"
							: "bg-white text-gray-800 border rounded-tl-none",
					)}
				>
					{typeof content === "string" ? (
						<div
							className={cn(
								"prose prose-sm max-w-none break-words",
								role === "user"
									? "prose-invert text-white prose-p:text-white"
									: "text-gray-800",
							)}
						>
							<ReactMarkdown>{content}</ReactMarkdown>
							{description && (
								<p className="mt-2 text-xs text-gray-500 italic border-t pt-2 border-gray-100">
									{description}
								</p>
							)}
						</div>
					) : (
						content
					)}
				</div>
			)}
		</div>
	);
};
