import type { SyncChatStateFn } from "@deviscope/shared";
import { useCallback } from "react";
import { useProjects } from "@/context/ProjectsContext";
import { useProject } from "@/context/project/ProjectProvider";
import { useUser } from "@/context/UserContext";

export const useChatSync = () => {
	const userContext = useUser();
	const { updateProject, project } = useProject();
	const { setProjects } = useProjects();
	const isGuest = !project?.id && !userContext?.profile;

	const syncChatState: SyncChatStateFn = useCallback(
		async ({
			stepId,
			answers,
			messages,
			path,
			activeGroupId,
			loopIndexes,
			name,
			category,
		}) => {
			const chatState = {
				currentStep: stepId,
				answers,
				path,
				loopIndexes,
				activeGroupId,
				messages: messages.filter((message) => message.type !== "options"),
			};

			const payload = {
				category,
				name: name && name.charAt(0).toUpperCase() + name.slice(1),
				chatState,
			};

			if (!project?.id) {
				debugger;
				if (isGuest) {
					localStorage.setItem(
						"temp_deviscope_project",
						JSON.stringify(payload),
					);
				}
				return;
			}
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
		[project?.id, isGuest, updateProject, setProjects],
	);

	return {
		syncChatState,
	};
};
