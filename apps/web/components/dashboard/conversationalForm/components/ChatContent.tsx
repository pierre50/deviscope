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
	const { updateProject } = useProject();
	const { setProjects } = useProjects();
	const {
		stepData,
		messages,
		activeGroupId,
		setMessages,
		setAnswers,
		handleNext,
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

	const onSaveEdit = (messageId: string, newContent: any, stepId: StepId) => {
		const editedMsg = messages.find((m) => m.id === messageId);
		if (!editedMsg) return;

		const targetGroupId = editedMsg.groupId || activeGroupId;

		const nextMessages = messages.map((m) =>
			m.id === messageId ? { ...m, content: newContent } : m,
		);

		const nextStepValues: string[] = nextMessages
			.filter(
				(message: Message) =>
					message.groupId === targetGroupId &&
					message.stepId === stepId &&
					message.role === "user",
			)
			.map((message: Message) =>
				message.type === "file" ? message.fileData?.url : message.content,
			)
			.filter((value): value is string => value != null);

		setMessages(nextMessages);

		setAnswers((prev) => ({
			...prev,
			[targetGroupId]: {
				...(prev[targetGroupId] || {}),
				[stepId]: nextStepValues,
			},
		}));

		// TODO: SYNC/SAVE avec le targetGroupId pour marquer le groupe comme "OUTDATED"
	};

	return (
		<div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/30">
			<ChatMessages
				optionsMode={stepData.optionsMode}
				onSaveEdit={onSaveEdit}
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
			/>

			{stepData.actionLabel && <ActionButton />}
			{stepData.actionStep === "START_ANALYSE" && (
				<AnalyzeButton preventStartAnalyze={preventStartAnalyze} />
			)}
		</div>
	);
};
