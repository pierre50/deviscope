import { STORAGE_KEYS, type SyncChatStateFn } from "@deviscope/shared";
import { useCallback } from "react";
import { useCreateProject } from "@/components/dashboard/hooks/useCreateProject";
import { useProjects } from "@/context/ProjectsContext";
import { useProject } from "@/context/project/ProjectProvider";
import { useUser } from "@/context/UserContext";

export const useChatSync = () => {
	const { profile } = useUser();
	const { updateProject, project, setProjectId } = useProject();
	const { setProjects } = useProjects();
	const { createProject } = useCreateProject();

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
				zipCode,
				name: name && name.charAt(0).toUpperCase() + name.slice(1),
				chatState,
			};

			if (!project?.id) {
				const newProject = await createProject(payload);
				setProjectId?.(newProject.id);
				if (!profile) {
					localStorage.setItem(STORAGE_KEYS.TEMP_PROJECT_ID, newProject.id);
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
		[
			project?.id,
			profile,
			updateProject,
			setProjects,
			createProject,
			setProjectId,
		],
	);

	return {
		syncChatState,
	};
};
