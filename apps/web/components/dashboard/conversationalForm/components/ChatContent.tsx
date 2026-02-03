"use client";

import type { ActionStep, Message, StepId } from "@deviscope/shared";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useProjects } from "@/context/ProjectsContext";
import { useProject } from "@/context/project/ProjectProvider";
import { useConversationalForm } from "../context/ConversationalFormProvider";
import { ActionButton } from "./ActionButton";
import { AnalyzeButton } from "./AnalyzeButton";
import { ChatMessages } from "./ChatMessages";

interface ChatContentFormProps {
	preventStartAnalyze?: () => void;
}

export const ChatContent = ({ preventStartAnalyze }: ChatContentFormProps) => {
	const router = useRouter();
	const { updateProject, deleteFile } = useProject();
	const { setProjects } = useProjects();
	const {
		category,
		path,
		currentStep,
		loopIndexes,
		stepData,
		messages,
		activeGroupId,
		answers,
		setMessages,
		setAnswers,
		handleNext,
		syncChatState,
	} = useConversationalForm();

	const executeAction = async (action: ActionStep) => {
		switch (action) {
			case "ARCHIVE_AND_REDIRECT": {
				const updated = await updateProject({ status: "archived" });
				setProjects((prev) =>
					prev.map((p) =>
						p.id === updated?.id
							? {
									id: updated.id,
									name: updated.name,
									status: updated.status,
									createdAt: updated.createdAt,
								}
							: p,
					),
				);
				toast.success("Projet archivé");
				router.push("/dashboard");
				return;
			}

			case "SEARCH_PRO":
				//TOTO: search google API
				return;
			default:
				return;
		}
	};

	const onDeleteMessage = async (message: Message) => {
		const editedMsg = messages.find((m) => m.id === message.id);
		if (!editedMsg) return;

		const targetGroupId = editedMsg.groupId || activeGroupId;

		if (message.type === "file" && message.fileData?.id) {
			try {
				await deleteFile(message.fileData.id);
			} catch (error) {
				console.error("Erreur suppression fichier:", error);
				return;
			}
		}

		const nextMessages = messages.filter((m) => m.id !== message.id);

		const nextStepValues: string[] = nextMessages
			.filter(
				(m: Message) =>
					m.groupId === targetGroupId &&
					m.stepId === message.stepId &&
					m.role === "user",
			)
			.map((m: Message) => (m.type === "file" ? m.fileData?.url : m.content))
			.filter((value): value is string => value != null);

		const nextAnswers = {
			...answers,
			[targetGroupId]: {
				...(answers[targetGroupId] || {}),
				[message.stepId]: nextStepValues,
			},
		};

		if (nextStepValues.length === 0) {
			delete nextAnswers[targetGroupId]?.[message.stepId];
		}

		setMessages(nextMessages);
		setAnswers(nextAnswers);

		syncChatState({
			category,
			stepId: currentStep,
			activeGroupId,
			answers: nextAnswers,
			messages: nextMessages,
			path,
			loopIndexes,
		});
	};

	return (
		<div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/30">
			<ChatMessages
				optionsMode={stepData.optionsMode}
				onSelect={(option) => {
					if (option.actionStep) {
						executeAction(option.actionStep);
					} else {
						const targetStep = option.nextStep || stepData.nextStep;
						handleNext(targetStep, {
							label: option.label,
							value: option.value,
							fromOptions: true,
						});
					}
				}}
				onMultipleSelect={(stepId, label, value) => {
					const targetStep = stepId || stepData.nextStep;
					handleNext(targetStep, {
						label,
						value,
						fromOptions: true,
					});
				}}
				onDeleteMessage={onDeleteMessage}
			/>

			{stepData.actionLabel && <ActionButton />}
			{stepData.actionStep === "START_ANALYZE" && (
				<AnalyzeButton preventStartAnalyze={preventStartAnalyze} />
			)}
		</div>
	);
};
