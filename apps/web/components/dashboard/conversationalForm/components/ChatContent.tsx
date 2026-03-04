"use client";

import type {
	ActionStep,
	Message,
	PreventStartAnalyzeFn,
} from "@deviscope/shared";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { useProjects } from "@/context/ProjectsContext";
import { useProject } from "@/context/project/ProjectProvider";
import { useConversationalForm } from "../context/ConversationalFormProvider";
import { ActionButton } from "./ActionButton";
import { AnalyzeButton } from "./AnalyzeButton";
import { ChatMessages } from "./ChatMessages";

interface ChatContentFormProps {
	preventStartAnalyze?: PreventStartAnalyzeFn;
}

export const ChatContent = ({ preventStartAnalyze }: ChatContentFormProps) => {
	const router = useRouter();
	const { updateProject, deleteFile, deleteMessage, project } = useProject();
	const { setProjects } = useProjects();
	const { stepData, messages, setMessages, handleNext, addMessage } =
		useConversationalForm();

	const scrollContainerRef = useRef<HTMLDivElement>(null);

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

			default:
				return;
		}
	};

	const onDeleteMessage = async (message: Message) => {
		const editedMsg = messages.find((m) => m.id === message.id);
		if (!editedMsg) return;

		if (message.type === "file" && message.fileData?.id) {
			try {
				await deleteFile(message.fileData.id);
			} catch (error) {
				console.error("Erreur suppression fichier:", error);
			}
		}

		const nextMessages = messages.filter((m) => m.id !== message.id);
		setMessages(nextMessages);

		if (project?.id) {
			deleteMessage(message.id);
		}
	};

	// biome-ignore lint/correctness/useExhaustiveDependencies: scroll needs to trigger whenever messages array updates
	useEffect(() => {
		const container = scrollContainerRef.current;
		if (!container) return;

		const resizeObserver = new ResizeObserver(() => {
			container.scrollTo({
				top: container.scrollHeight,
				behavior: "instant",
			});
		});

		if (container.firstChild) {
			resizeObserver.observe(container.firstChild as Element);
		}

		return () => resizeObserver.disconnect();
	}, [messages]);

	return (
		<div
			ref={scrollContainerRef}
			className="flex-1 flex flex-col overflow-y-auto overflow-x-hidden bg-slate-50/30"
		>
			<ChatMessages
				optionsMode={stepData.optionsMode}
				onSelect={(option) => {
					if (option.actionStep) {
						executeAction(option.actionStep);
					} else {
						const targetStep = option.nextStep || stepData.nextStep;
						const newMessages = addMessage("user", {
							content: option.label,
							value: option.value,
							fromOptions: true,
						});
						handleNext(targetStep, {
							messages: newMessages,
						});
					}
				}}
				onMultipleSelect={(stepId, content, value) => {
					const targetStep = stepId || stepData.nextStep;
					const newMessages = addMessage("user", {
						content,
						value,
						fromOptions: true,
					});
					handleNext(targetStep, {
						messages: newMessages,
					});
				}}
				onDeleteMessage={onDeleteMessage}
			/>

			<div className="sticky bottom-0 bg-linear-to-t from-white via-white to-transparent space-y-4 z-50">
				{stepData.actionLabel && <ActionButton />}
				{stepData.actionStep === "START_ANALYZE" && (
					<AnalyzeButton preventStartAnalyze={preventStartAnalyze} />
				)}
			</div>
		</div>
	);
};
