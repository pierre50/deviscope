"use client";

import type { FileType, ProjectAnswers } from "@deviscope/shared";
import { Paperclip, Send } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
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

	const {
		currentStep,
		stepData,
		answers,
		setAnswers,
		activeGroupId,
		addMessage,
		handleNext,
		inputMode,
		isFileAllowed,
		isTextAllowed,
	} = useConversationalForm();

	const placeholder = useMemo(() => {
		if (currentStep === "ANALYZE_CONFIRM") {
			return "Prêt pour l'expertise...";
		}

		const fileTypeLabel =
			stepData.allowedFileTypes === "images"
				? "une photo"
				: stepData.allowedFileTypes === "pdfs"
					? "un PDF"
					: "un document";

		switch (inputMode) {
			case "file-only":
				return `Cliquez sur le trombone pour joindre ${fileTypeLabel}...`;
			case "text-only":
				return "Écrivez votre message ici...";
			case "mixed":
				return `Écrivez un message ou joignez ${fileTypeLabel}...`;
			default:
				return "Sélectionnez une option ci-dessus...";
		}
	}, [currentStep, inputMode, stepData.allowedFileTypes]);

	const sendMessage = async (text: string) => {
		const addAnswer = (text: string): ProjectAnswers => {
			const currentGroupAnswers = answers[activeGroupId] || {};
			const existing = currentGroupAnswers[currentStep] || [];
			const currentArray = Array.isArray(existing) ? existing : [existing];

			const updatedAnswers = {
				...answers,
				[activeGroupId]: {
					...currentGroupAnswers,
					[currentStep]: [...currentArray, text],
				},
			};

			setAnswers(updatedAnswers);
			return updatedAnswers;
		};
		const newMessages = addMessage("user", { content: text });
		const newAnswers = addAnswer(text);
		if (!stepData.actionLabel && stepData.nextStep) {
			handleNext(stepData.nextStep, {
				value: text,
				messages: newMessages,
				answers: newAnswers,
			});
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
				inputMode === "none" && "bg-slate-50 opacity-60",
			)}
		>
			<input
				id="file-upload"
				type="file"
				className="hidden"
				aria-label="Télécharger un fichier"
				ref={fileInputRef}
				onChange={async (evt) => {
					await handleFileUpload(evt);
					evt.target.value = "";
				}}
				accept={getAcceptAttribute(stepData.allowedFileTypes)}
				disabled={!isFileAllowed}
			/>

			<Button
				aria-label="Joindre un fichier"
				variant="secondary"
				leftIcon={Paperclip}
				size="icon"
				onClick={() => fileInputRef.current?.click()}
				disabled={!isFileAllowed}
			/>

			<Input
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
				leftIcon={Send}
				onClick={() => {
					return handleSend();
				}}
			/>
		</div>
	);
};
