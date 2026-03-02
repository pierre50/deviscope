import type { SyncChatStateFn } from "@deviscope/shared";
import { useCallback } from "react";
import { useProjects } from "@/context/ProjectsContext";
import { useProject } from "@/context/project/ProjectProvider";

export const useChatSync = () => {
	const { updateProject, project } = useProject();
	const { setProjects } = useProjects();

	const syncChatState: SyncChatStateFn = useCallback(
		async ({
			zipCode,
			stepId,
			answers,
			messages,
			path,
			activeGroupId,
			loopIndexes,
			name,
			category,
		}) => {
			if (!project?.id) {
				return;
			}
			const chatState = {
				currentStep: stepId,
				answers,
				path,
				loopIndexes,
				activeGroupId,
				messages: messages
					.map((message) => ({ ...message, isStreaming: false }))
					.filter((message) => message.type !== "options"),
			};

			const payload = {
				category,
				zipCode,
				name: name && name.charAt(0).toUpperCase() + name.slice(1),
				chatState,
			};
			const updated = await updateProject(payload);
			setProjects((prev) =>
				prev.map((p) =>
					p.id === updated.id
						? {
								id: updated.id,
								name: updated.name,
								status: updated.status,
								createdAt: updated.createdAt,
							}
						: p,
				),
			);
		},
		[project?.id, updateProject, setProjects],
	);

	return {
		syncChatState,
	};
};
