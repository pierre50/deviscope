import type {
	AddMessageFn,
	HandleNextFn,
	LoopIndexes,
	Message,
	ProjectAnswers,
	ProjectCategory,
	ProjectFile,
	StepId,
	SyncChatStateFn,
} from "@deviscope/shared";
import { validateProjectFile } from "@deviscope/shared";
import { PROJECT_TREE } from "@/config/steps";
import { useProject } from "@/context/ProjectContext";
import { apiClient } from "@/lib/api-client";
import { quickScanFile } from "@/lib/scan";

interface UseFileHandlingProps {
	category: ProjectCategory;
	activeGroupId: string;
	loopIndexes: LoopIndexes;
	path: StepId[];
	messages: Message[];
	setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
	currentStep: StepId;
	answers: ProjectAnswers;
	files: ProjectFile[];
	setFiles: React.Dispatch<React.SetStateAction<ProjectFile[]>>;
	projectId?: string;
	addMessage: AddMessageFn;
	syncChatState: SyncChatStateFn;
	setAnswers: React.Dispatch<React.SetStateAction<ProjectAnswers>>;
	setIsAnalyzing: React.Dispatch<React.SetStateAction<boolean>>;
	handleNext: HandleNextFn;
}

export const useFileHandling = ({
	category,
	activeGroupId,
	loopIndexes,
	path,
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
}: UseFileHandlingProps) => {
	const { setProject } = useProject();
	const stepData = PROJECT_TREE[currentStep] || {
		inputMode: "mixed",
		allowedFileTypes: "all",
		question: "",
	};
	const allowedFile = stepData.allowedFileTypes;

	const completeFileChatInteraction = async (file: ProjectFile) => {
		const updatedAnswers = { ...answers };

		if (!updatedAnswers[activeGroupId]) {
			updatedAnswers[activeGroupId] = {};
		}

		const existing = updatedAnswers[activeGroupId][currentStep] || [];

		updatedAnswers[activeGroupId][currentStep] = [
			...(Array.isArray(existing) ? existing : [existing]),
			file.url,
		];

		setAnswers(updatedAnswers);

		const cleanMessages = messages.filter((m) => m.type !== "options");
		const userFileMsg: Message = {
			id: crypto.randomUUID(),
			role: "user",
			type: "file",
			groupId: activeGroupId,
			stepId: currentStep,
			fileData: {
				name: file.name,
				size: file.size,
				type: file.type,
				url: file.url,
			},
		};

		let finalMessages = [...cleanMessages, userFileMsg];

		const botSuccessMsg: Message = {
			id: crypto.randomUUID(),
			groupId: activeGroupId,
			role: "bot",
			stepId: currentStep,
			content: stepData?.uploadSuccessMessage || "Fichier bien reçu.",
			type: "text",
		};
		finalMessages = [...finalMessages, botSuccessMsg];

		setMessages(finalMessages);

		if (projectId) {
			await syncChatState({
				category,
				stepId: currentStep,
				answers: updatedAnswers,
				messages: finalMessages,
				path,
				loopIndexes,
				activeGroupId,
			});
		}
	};

	const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (!file) {
			return;
		}

		const isPdf = file.type === "application/pdf";
		const validation = validateProjectFile(file, files, {
			allowedMode: allowedFile,
		});

		if (!validation.isValid) {
			return addMessage("bot", { content: validation.error });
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

		if (projectId) {
			try {
				const formData = new FormData();
				formData.append("file", file);

				const { data } = await apiClient.post(
					`/projects/${projectId}/upload`,
					formData,
					true,
				);

				const finalFile = data.file;

				setFiles((prev) => [...prev, finalFile]);
				setProject((prev) => {
					if (!prev) return prev;

					const alreadyExists = (prev.files || []).some(
						(f) => f.id === finalFile.id,
					);
					if (alreadyExists) return prev;

					return {
						...prev,
						files: [...(prev.files || []), finalFile],
					};
				});
				await completeFileChatInteraction(finalFile);
			} catch (error) {
				console.error("Erreur upload:", error);
				return addMessage("bot", {
					content: "Erreur lors de l'envoi du fichier au serveur.",
				});
			}
		}
	};

	return {
		handleFileUpload,
	};
};
