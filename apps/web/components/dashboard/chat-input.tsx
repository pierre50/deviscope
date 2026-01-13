"use client";

import { Paperclip, Send } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { FileType, StepInputMode } from "@/config/steps";
import { cn } from "@/lib/utils";

interface ChatInputProps {
	onFileSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
	onSendMessage: (text: string) => void;
	placeholder?: string;
	mode: StepInputMode;
	allowedFileTypes?: FileType;
}

const getAcceptAttribute = (type?: FileType) => {
	switch (type) {
		case "images":
			return "image/*";
		case "pdfs":
			return "application/pdf";
		default:
			return "image/*,application/pdf";
	}
};

export const ChatInput = ({
	onFileSelect,
	onSendMessage,
	allowedFileTypes,
	placeholder = "Répondez ici...",
	mode,
}: ChatInputProps) => {
	const [inputValue, setInputValue] = useState("");
	const fileInputRef = useRef<HTMLInputElement>(null);

	const isFileAllowed = mode === "mixed" || mode === "file-only";
	const isTextAllowed = mode === "mixed" || mode === "text-only";

	const handleSend = () => {
		if (!isTextAllowed || !inputValue.trim()) {
			return;
		}
		if (inputValue) {
			onSendMessage(inputValue);
			setInputValue("");
		}
	};

	return (
		<div
			className={cn(
				"p-4 border-t flex items-center gap-2",
				mode === "none" && "bg-slate-50 opacity-60",
			)}
		>
			<input
				id="file-upload"
				type="file"
				className="hidden"
				ref={fileInputRef}
				onChange={onFileSelect}
				accept={getAcceptAttribute(allowedFileTypes)}
				disabled={!isFileAllowed}
			/>

			<Button
				variant="ghost"
				size="icon"
				asChild
				className="rounded-xl hover:bg-gray-100 disabled:opacity-50"
				disabled={!isFileAllowed}
				onClick={() => {
					return fileInputRef.current?.click();
				}}
			>
				<label htmlFor="file-upload">
					<Paperclip className="h-5 w-5 text-gray-400" />
					<span className="sr-only">Joindre un fichier</span>
				</label>
			</Button>

			<input
				disabled={!isTextAllowed}
				value={inputValue}
				onChange={(e) => setInputValue(e.target.value)}
				className={cn(
					"flex-1 px-4 py-2 text-sm bg-gray-100 rounded-xl focus:outline-none focus:ring-2 transition-all",
					!isTextAllowed
						? "cursor-not-allowed opacity-60 text-gray-400 select-none"
						: "focus:ring-black/5 text-gray-700",
				)}
				placeholder={placeholder}
				onKeyDown={(e) => {
					if (e.key === "Enter" && isTextAllowed) {
						return handleSend();
					}
				}}
			/>

			<Button
				size="icon"
				disabled={!isTextAllowed || !inputValue.trim()}
				className={cn(
					"rounded-xl transition-all",
					isTextAllowed
						? "bg-gray-200 text-gray-400"
						: "bg-black text-white hover:opacity-90",
				)}
				onClick={() => {
					return handleSend();
				}}
			>
				<Send className="h-4 w-4" />
			</Button>
		</div>
	);
};
