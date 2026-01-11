import { PROJECT_TREE, type StepId } from "@/config/steps";
import { quickScanFile } from "@/lib/scan";
import type { Message, UploadedFile } from "../types";

interface UseFileHandlingProps {
	messages: Message[];
	setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
	currentStep: StepId;
	answers: Record<string, any>;
	uploadedFiles: UploadedFile[];
	setUploadedFiles: React.Dispatch<React.SetStateAction<UploadedFile[]>>;
	projectId?: string;
	addMessage: (
		role: "bot" | "user",
		payload: { content?: any; options?: any[]; fileData?: any },
		type?: "text" | "options" | "file",
	) => void;
	syncChatState: (
		step: StepId,
		currentAnswers: any,
		currentMessages: Message[],
	) => Promise<void>;
	setIsAnalyzing: React.Dispatch<React.SetStateAction<boolean>>;
	handleNext: (
		nextStep: StepId,
		label?: string,
		value?: string,
		showInChat?: boolean,
	) => Promise<void>;
}

export const useFileHandling = ({
	messages,
	setMessages,
	currentStep,
	answers,
	uploadedFiles,
	setUploadedFiles,
	projectId,
	addMessage,
	syncChatState,
	setIsAnalyzing,
	handleNext,
}: UseFileHandlingProps) => {
	const stepData = PROJECT_TREE[currentStep] || {
		inputMode: "mixed",
		allowedFileTypes: "all",
		question: "",
	};
	const allowedFile = stepData.allowedFileTypes || "all";

	const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (!file) {
			return;
		}

		const allowed = allowedFile;
		const isImage = file.type.startsWith("image/");
		const isPdf = file.type === "application/pdf";

		if (allowed === "images" && !isImage) {
			return addMessage("bot", {
				content: "Désolé, je n'accepte que des images pour cette étape.",
			});
		}
		if (allowed === "pdfs" && !isPdf) {
			return addMessage("bot", {
				content: "Veuillez envoyer un document au format PDF.",
			});
		}

		const isDuplicate = uploadedFiles.some(
			(f) => f.file.name === file.name && f.file.size === file.size,
		);
		if (isDuplicate) {
			return addMessage("bot", {
				content: "Ce document est déjà présent dans votre dossier.",
			});
		}

		const fileData = {
			name: file.name,
			size: file.size,
			type: file.type,
			url: URL.createObjectURL(file),
		};

		const cleanMessages = messages.filter((m) => m.type !== "options");
		const userFileMsg: Message = {
			role: "user",
			type: "file",
			fileData: fileData,
		};

		const messagesAfterUpload = [...cleanMessages, userFileMsg];

		setMessages(messagesAfterUpload);
		setUploadedFiles((prev) => [
			...prev,
			{
				file,
				id: crypto.randomUUID(),
				uploadedAt: new Date(),
				status: "pending" as const,
			},
		]);

		if (projectId) {
			await syncChatState(currentStep, answers, messagesAfterUpload);
		}

		setIsAnalyzing(true);
		const scan = await quickScanFile(file);

		return setTimeout(async () => {
			setIsAnalyzing(false);

			if (scan.type === "DEVIS" && currentStep !== "DEVIS_COMPARE") {
				return handleNext("FINAL_CONFIRM", "Document détecté : Devis");
			}

			if (currentStep === "LOOP_WAITING") {
				return;
			}

			const successMessage =
				stepData.uploadSuccessMessage || "Fichier bien reçu.";
			const botSuccessMsg: Message = {
				role: "bot",
				content: successMessage,
				type: "text",
			};

			const finalMessages = [...messagesAfterUpload, botSuccessMsg];
			setMessages(finalMessages);

			if (projectId) {
				await syncChatState(currentStep, answers, finalMessages);
			}
		}, 1000);
	};

	return {
		handleFileUpload,
	};
};
