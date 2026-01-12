import { PROJECT_TREE, type StepId } from "@/config/steps";
import { apiClient } from "@/lib/api-client";
import { quickScanFile } from "@/lib/scan";
import type { Message, ProjectFile } from "../types";

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ALLOWED_MIME_TYPES = [
	"application/pdf",
	"image/png",
	"image/jpeg",
	"image/webp",
];

interface UseFileHandlingProps {
	messages: Message[];
	setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
	currentStep: StepId;
	answers: Record<string, any>;
	files: ProjectFile[];
	setFiles: React.Dispatch<React.SetStateAction<ProjectFile[]>>;
	projectId?: string;
	addMessage: (
		role: "bot" | "user",
		payload: { content?: any; options?: any[]; fileData?: ProjectFile },
		type?: "text" | "options" | "file",
	) => void;
	syncChatState: (
		step: StepId,
		currentAnswers: any,
		currentMessages: Message[],
	) => Promise<void>;
	setAnswers: React.Dispatch<React.SetStateAction<Record<string, any>>>;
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
	setAnswers,
	currentStep,
	answers,
	files,
	setFiles,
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

	const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (!file) return;

		const isPdf = file.type === "application/pdf";
		const isImage = file.type.startsWith("image/");

		if (stepData.allowedFileTypes === "images" && !isImage) {
			return addMessage("bot", {
				content: "Désolé, je n'accepte que des images ici.",
			});
		}
		if (stepData.allowedFileTypes === "pdfs" && !isPdf) {
			return addMessage("bot", { content: "Veuillez envoyer un PDF." });
		}
		if (file.size > MAX_FILE_SIZE) {
			return addMessage("bot", { content: "Fichier trop lourd (max 10Mo)." });
		}
		if (!ALLOWED_MIME_TYPES.includes(file.type)) {
			return addMessage("bot", { content: "Format non supporté." });
		}

		const isDuplicate = files.some(
			(f) => f.name === file.name && f.size === file.size,
		);
		if (isDuplicate) {
			return addMessage("bot", { content: "Ce document est déjà présent." });
		}

		setIsAnalyzing(true);
		try {
			const scan = await quickScanFile(file);
			if (isPdf && scan.type !== "DEVIS") {
				setIsAnalyzing(false);
				return addMessage("bot", {
					content: "Ce PDF ne semble pas être un devis.",
				});
			}
		} catch (error) {
			console.error("Scan error:", error);
		} finally {
			setIsAnalyzing(false);
		}

		const localUrl = URL.createObjectURL(file);
		const newProjectFile: ProjectFile = {
			id: crypto.randomUUID(),
			name: file.name,
			type: file.type,
			size: file.size,
			url: localUrl,
			status: projectId ? "uploading" : "pending",
			uploadedAt: new Date().toISOString(),
			file: file,
		};

		setFiles((prev) => [...prev, newProjectFile]);

		const cleanMessages = messages.filter((m) => m.type !== "options");
		const userFileMsg: Message = {
			role: "user",
			type: "file",
			fileData: newProjectFile,
		};
		const messagesAfterUpload = [...cleanMessages, userFileMsg];
		setMessages(messagesAfterUpload);

		let finalUrl = localUrl;
		if (projectId) {
			try {
				const formData = new FormData();
				formData.append("file", file);
				const { data } = await apiClient.post(
					`/projects/${projectId}/upload`,
					formData,
				);

				finalUrl = data.project.files?.at(-1)?.url || localUrl;

				setFiles((prev) =>
					prev.map((f) =>
						f.id === newProjectFile.id
							? { ...f, status: "success", url: finalUrl, file: undefined }
							: f,
					),
				);
			} catch (error) {
				setFiles((prev) =>
					prev.map((f) =>
						f.id === newProjectFile.id ? { ...f, status: "error" } : f,
					),
				);
				return addMessage("bot", {
					content: "Erreur lors de l'envoi au serveur.",
				});
			}
		}

		setAnswers((prev) => ({
			...prev,
			[currentStep]: [
				...(Array.isArray(prev[currentStep]) ? prev[currentStep] : []),
				finalUrl,
			],
		}));

		if (projectId) {
			await syncChatState(currentStep, answers, messagesAfterUpload);
		}

		setTimeout(() => {
			const botSuccessMsg: Message = {
				role: "bot",
				content: stepData.uploadSuccessMessage || "Fichier bien reçu.",
				type: "text",
			};
			setMessages((prev) => [...prev, botSuccessMsg]);
		}, 600);
	};

	return { handleFileUpload };
};
