"use client";

import type { FileType } from "@deviscope/shared";
import { Paperclip, Send } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/Buttond";
import { useProject } from "@/context/project/ProjectProvider";
import { cn } from "@/lib/utils";
import { useConversationalForm } from "../context/ConversationalFormProvider";
import { useFileHandling } from "../hooks/useFileHandling";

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

export const ChatInput = () => {
	const [inputValue, setInputValue] = useState("");
	const fileInputRef = useRef<HTMLInputElement>(null);

	const { isAnalyzing } = useProject();
	const {
		currentStep,
		stepData,
		setAnswers,
		activeGroupId,
		addMessage,
		handleNext,
	} = useConversationalForm();

	const mode = isAnalyzing ? "none" : stepData.inputMode;
	const isFileAllowed = mode === "mixed" || mode === "file-only";
	const isTextAllowed = mode === "mixed" || mode === "text-only";
	const placeholder = useMemo(() => {
		if (currentStep === "ANALYSE_CONFIRM") {
			return "Prêt pour l'expertise...";
		}

		const fileTypeLabel =
			stepData.allowedFileTypes === "images"
				? "une photo"
				: stepData.allowedFileTypes === "pdfs"
					? "un PDF"
					: "un document";

		switch (stepData.inputMode) {
			case "file-only":
				return `Cliquez sur le trombone pour joindre ${fileTypeLabel}...`;
			case "text-only":
				return "Écrivez votre message ici...";
			case "mixed":
				return `Écrivez un message ou joignez ${fileTypeLabel}...`;
			case "none":
			default:
				return "Sélectionnez une option ci-dessus...";
		}
	}, [currentStep, stepData.inputMode, stepData.allowedFileTypes]);

	const sendMessage = async (text: string) => {
		const updateAnswers = (text: string) => {
			setAnswers((prev) => {
				const currentGroupAnswers = prev[activeGroupId] || {};
				const existing = currentGroupAnswers[currentStep] || [];
				const currentArray = Array.isArray(existing) ? existing : [existing];

				return {
					...prev,
					[activeGroupId]: {
						...currentGroupAnswers,
						[currentStep]: [...currentArray, text],
					},
				};
			});
		};
		addMessage("user", { content: text });
		updateAnswers(text);
		if (!stepData.actionLabel && stepData.nextStep) {
			handleNext(stepData.nextStep, { value: text });
		}
	};

	const { handleFileUpload } = useFileHandling();

	const handleSend = () => {
		if (!isTextAllowed || !inputValue.trim()) {
			return;
		}
		if (inputValue) {
			sendMessage(inputValue);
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
				onChange={handleFileUpload}
				accept={getAcceptAttribute(stepData.allowedFileTypes)}
				disabled={!isFileAllowed}
			/>

			<Button
				variant="ghost"
				size="icon"
				asChild
				className="rounded-[var(--radius)] hover:bg-gray-100 disabled:opacity-50"
				disabled={!isFileAllowed}
			>
				<label htmlFor="file-upload">
					<Paperclip className="h-5 w-5 text-gray-400" />
					<span className="sr-only">Joindre un fichier</span>
				</label>
			</Button>

			<input
				className={cn(
					"flex-1 px-4 py-2 text-sm bg-gray-100 rounded-[var(--radius)] focus:outline-none focus:ring-2 transition-all",
					!isTextAllowed
						? "cursor-not-allowed opacity-60 text-gray-400 select-none"
						: "focus:ring-black/5 text-gray-700",
				)}
				value={inputValue}
				disabled={!isTextAllowed}
				onChange={(evt) => setInputValue(evt.target.value)}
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
					"rounded-[var(--radius)] transition-all",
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
