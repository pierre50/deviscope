"use client";

import ReactMarkdown from "react-markdown";
import type { StepId } from "@/config/steps";
import { cn } from "@/lib/utils";
import { ChatOptions } from "./chat-options";
import { FilePreview } from "./file-preview";

interface ChatMessageItemProps {
	role: "bot" | "user";
	content?: any; // Peut être du texte, du JSX ou un objet fichier
	type?: "text" | "options" | "file";
	options?: any[];
	fileData?: any; // Données brutes du fichier (name, url, etc.)
	onSelect?: (nextStep: StepId, label: string, value: string) => void;
}

export const ChatMessageItem = ({
	role,
	content,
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
			{/* 1. CAS DES OPTIONS (BOUTONS) */}
			{type === "options" && options && onSelect ? (
				<div className="w-full max-w-[85%]">
					<ChatOptions options={options} onSelect={onSelect} />
				</div>
			) : /* 2. CAS DES FICHIERS (PREVIEW) */
			type === "file" && fileData ? (
				<div className="max-w-[85%]">
					<FilePreview fileData={fileData} />
				</div>
			) : (
				/* 3. CAS DU TEXTE (MARKDOWN) */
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
						</div>
					) : (
						// Fallback si content est déjà du JSX
						content
					)}
				</div>
			)}
		</div>
	);
};
