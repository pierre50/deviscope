import { PROJECT_TREE, type StepId } from "@/config/steps";
import { apiClient } from "@/lib/api-client";
import { validateProjectFile } from "@/lib/file-validation";
import { quickScanFile } from "@/lib/scan";
import type {
	AddMessageFn,
	HandleNextFn,
	LoopIndexes,
	Message,
	ProjectAnswers,
	ProjectFile,
	SyncChatStateFn,
} from "@/types/project";

interface UseFileHandlingProps {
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
	const stepData = PROJECT_TREE[currentStep] || {
		inputMode: "mixed",
		allowedFileTypes: "all",
		question: "",
	};
	const allowedFile = stepData.allowedFileTypes;

	const completeFileChatInteraction = async (
		file: { name: string; size: number; type: string },
		finalUrl: string,
	) => {
		const updatedAnswers = { ...answers };
		const existing = updatedAnswers[currentStep] || [];
		updatedAnswers[currentStep] = [
			...(Array.isArray(existing) ? existing : [existing]),
			finalUrl,
		];
		setAnswers(updatedAnswers);

		const cleanMessages = messages.filter((m) => m.type !== "options");
		const userFileMsg: Message = {
			id: crypto.randomUUID(),
			role: "user",
			type: "file",
			stepId: currentStep,
			fileData: {
				name: file.name,
				size: file.size,
				type: file.type,
				url: finalUrl,
			},
		};

		let finalMessages = [...cleanMessages, userFileMsg];

		if (currentStep !== "LOOP_WAITING") {
			const botSuccessMsg: Message = {
				id: crypto.randomUUID(),
				role: "bot",
				stepId: currentStep,
				content: stepData?.uploadSuccessMessage || "Fichier bien reçu.",
				type: "text",
			};
			finalMessages = [...finalMessages, botSuccessMsg];
		}

		setMessages(finalMessages);

		if (projectId) {
			await syncChatState(
				currentStep,
				updatedAnswers,
				finalMessages,
				path,
				loopIndexes,
			);
		}
	};

	const injectExternalFile = async (newFile: ProjectFile) => {
		setFiles((prev) => [...prev, newFile]);

		setFiles((prev) => [
			...prev,
			{
				...newFile,
				status: "pending",
			},
		]);
		addMessage("bot", {
			content: `J'ai bien reçu votre document : ${newFile.name}. Je l'ajoute à l'expertise.`,
		});
		if (
			stepData.inputMode &&
			["mixed", "file-only"].includes(stepData.inputMode)
		) {
			await completeFileChatInteraction(newFile, newFile.url);
		} else {
			addMessage("bot", {
				content: `En attendant, pourriez-vous répondre à ma question précédente ? \n\n **${stepData.question}**`,
			});

			if (projectId) {
				await syncChatState(currentStep, answers, messages, path, loopIndexes);
			}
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

		const localUrl = URL.createObjectURL(file);
		const localId = crypto.randomUUID();

		let finalUrl = localUrl;

		setFiles((prev) => [
			...prev,
			{
				id: localId,
				url: localUrl,
				name: file.name,
				type: file.type,
				size: file.size,
				file,
				createdAt: new Date().toISOString(),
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

		await completeFileChatInteraction(file, finalUrl);

		URL.revokeObjectURL(localUrl);
	};

	return {
		handleFileUpload,
		injectExternalFile,
	};
};
