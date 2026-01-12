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
		payload: { content?: any; options?: any[]; fileData?: any },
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
	const allowedFile = stepData.allowedFileTypes || "all";

	const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (!file) {
			return;
		}

		if (files.length >= 10) {
			return addMessage("bot", {
				content: "Vous avez atteint la limite de 10 fichiers pour ce projet.",
			});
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

		const isDuplicate = files.some(
			({ name, size }) => name === file.name && size === file.size,
		);
		if (isDuplicate) {
			return addMessage("bot", {
				content: "Ce document est déjà présent dans votre dossier.",
			});
		}

		if (file.size > MAX_FILE_SIZE) {
			return addMessage("bot", {
				content: "Ce fichier est trop lourd. La limite est de 10 Mo.",
			});
		}

		if (!ALLOWED_MIME_TYPES.includes(file.type)) {
			return addMessage("bot", {
				content:
					"Format non supporté. Veuillez envoyer un PDF ou une image (PNG, JPEG, WebP).",
			});
		}

		if (isPdf) {
			setIsAnalyzing(true);
			try {
				const scan = await quickScanFile(file);

				if (scan.type !== "DEVIS") {
					setIsAnalyzing(false);
					return addMessage("bot", {
						content:
							"Ce PDF ne ressemble pas à un devis. Vérifiez qu'il contient bien des prix et des prestations.",
					});
				}
			} catch (error) {
				console.error("Erreur lors du scan:", error);
				setIsAnalyzing(false);
				return addMessage("bot", {
					content:
						"Désolé, je n'ai pas réussi à lire ce PDF. Assurez-vous qu'il n'est pas corrompu ou protégé.",
				});
			} finally {
				setIsAnalyzing(false);
			}
		}

		const localUrl = URL.createObjectURL(file);
		const localId = crypto.randomUUID();
		const fileData = {
			name: file.name,
			size: file.size,
			type: file.type,
			url: localUrl,
		};

		let finalUrl = localUrl;

		setFiles((prev) => [
			...prev,
			{
				id: localId,
				file,
				uploadedAt: new Date(),
				status: "pending",
			},
		]);

		if (projectId) {
			try {
				const formData = new FormData();
				formData.append("file", file);

				const uploadRes = await apiClient.post(
					`/projects/${projectId}/upload`,
					formData,
					true,
				);

				finalUrl = uploadRes.data.file.url;

				setFiles((prev) =>
					prev.map((f) =>
						f.id === localId ? { ...f, status: "success", url: finalUrl } : f,
					),
				);
			} catch (error) {
				console.error("Erreur upload:", error);
				setFiles((prev) =>
					prev.map((f) => (f.id === localId ? { ...f, status: "error" } : f)),
				);
				return addMessage("bot", {
					content: "Erreur lors de l'envoi du fichier au serveur.",
				});
			}
		}

		setAnswers((prev) => {
			const existing = prev[currentStep] || [];
			return {
				...prev,
				[currentStep]: [
					...(Array.isArray(existing) ? existing : [existing]),
					finalUrl,
				],
			};
		});

		const cleanMessages = messages.filter((m) => m.type !== "options");
		const userFileMsg: Message = {
			role: "user",
			type: "file",
			fileData: {
				name: file.name,
				size: file.size,
				type: file.type,
				url: finalUrl,
			},
		};

		const messagesAfterUpload = [...cleanMessages, userFileMsg];

		setMessages(messagesAfterUpload);
		setFiles((prev) => [
			...prev,
			{
				file,
				id: crypto.randomUUID(),
				uploadedAt: new Date(),
				status: "pending" as const,
			},
		]);

		URL.revokeObjectURL(localUrl);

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
	};

	return {
		handleFileUpload,
	};
};
