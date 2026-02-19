import type { Message, ProjectFile } from "@deviscope/shared";
import { validateProjectFile } from "@deviscope/shared";
import { useProject } from "@/context/project/ProjectProvider";
import { useUser } from "@/context/UserContext";
import { apiClient } from "@/lib/api-client";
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

	const completeFileChatInteraction = async (
		file: ProjectFile,
		tempMessageId: string,
	) => {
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
				id: file.id,
				name: file.name,
				size: file.size,
				type: file.type,
				url: file.url,
			},
		};

		const finalMessages = [
			...cleanMessages.filter(({ id }) => id !== tempMessageId),
			userFileMsg,
		];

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

		const validation = validateProjectFile(file, files, {
			allowedMode: stepData.allowedFileTypes,
			activeGroupId,
			planLimits: plan.limits,
		});

		if (!validation.isValid) {
			return addMessage("bot", { content: validation.error });
		}

		const tempMessageId = crypto.randomUUID();

		const optimisticFileMsg: Message = {
			id: tempMessageId,
			role: "user",
			type: "file",
			uploading: !!project?.id,
			stepId: currentStep,
			groupId: activeGroupId,
			fileData: {
				id: tempMessageId,
				name: file.name,
				size: file.size,
				type: file.type,
				url: URL.createObjectURL(file),
			},
		};

		setMessages((prev) => [...prev, optimisticFileMsg]);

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
				await completeFileChatInteraction(finalFile, tempMessageId);
			} catch (error) {
				console.error("Erreur upload:", error);
				return addMessage("bot", {
					content: "Erreur lors de l'envoi du fichier au serveur.",
				});
			}
		} else {
			const previewProjectFile: ProjectFile = {
				id: tempMessageId,
				name: file.name,
				url: URL.createObjectURL(file),
				type: file.type,
				size: file.size,
				groupId: activeGroupId,
				createdAt: new Date().toISOString(),
				file: file,
			};
			const updatedAnswers = { ...answers };

			if (!updatedAnswers[activeGroupId]) {
				updatedAnswers[activeGroupId] = {};
			}

			const existing = updatedAnswers[activeGroupId][currentStep] || [];

			updatedAnswers[activeGroupId][currentStep] = [
				...(Array.isArray(existing) ? existing : [existing]),
				tempMessageId,
			];

			setAnswers(updatedAnswers);

			setFiles((prev) => [...prev, previewProjectFile]);
		}
	};

	return {
		handleFileUpload,
	};
};
