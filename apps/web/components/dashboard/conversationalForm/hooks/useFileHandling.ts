import type { Message, ProjectFile } from "@deviscope/shared";
import { validateProjectFile } from "@deviscope/shared";
import { useProject } from "@/context/project/ProjectProvider";
import { useUser } from "@/context/UserContext";
import { apiClient } from "@/lib/api-client";
import { quickScanFile } from "@/lib/scan";
import { useConversationalForm } from "../context/ConversationalFormProvider";

export const useFileHandling = () => {
	const { plan } = useUser();
	const { setFiles, files, project } = useProject();

	const {
		category,
		currentStep,
		loopIndexes,
		messages,
		setMessages,
		answers,
		setAnswers,
		activeGroupId,
		path,
		stepData,
		syncChatState,
		addMessage,
	} = useConversationalForm();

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

		if (project?.id) {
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
			allowedMode: stepData.allowedFileTypes,
			activeGroupId,
			planLimits: plan.limits,
		});

		if (!validation.isValid) {
			return addMessage("bot", { content: validation.error });
		}

		/*if (isPdf) {
			try {
				const scan = await quickScanFile(file);

				if (scan.type !== "DEVIS") {
					return addMessage("bot", {
						content:
							"Ce PDF ne ressemble pas à un devis. Vérifiez qu'il contient bien des prix et des prestations.",
					});
				}
			} catch (error) {
				console.error("Erreur lors du scan:", error);
				return addMessage("bot", {
					content:
						"Désolé, je n'ai pas réussi à lire ce PDF. Assurez-vous qu'il n'est pas corrompu ou protégé.",
				});
			}
		}*/

		if (project?.id) {
			try {
				const formData = new FormData();
				if (activeGroupId) {
					formData.append("groupId", activeGroupId);
				}
				formData.append("file", file);

				const { data } = await apiClient.post(
					`/projects/${project.id}/upload`,
					formData,
					true,
				);

				const finalFile = data.file;

				setFiles((prev) => [...prev, finalFile]);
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
