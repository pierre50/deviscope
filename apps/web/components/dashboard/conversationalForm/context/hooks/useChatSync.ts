import type { SyncChatStateFn } from "@deviscope/shared";
import { useCallback } from "react";
import { useProjects } from "@/context/ProjectsContext";
import { useProject } from "@/context/project/ProjectProvider";

export const useChatSync = () => {
	const { updateProject, project } = useProject();
	const { setProjects } = useProjects();

	const syncChatState: SyncChatStateFn = useCallback(
		async ({ stepId, activeGroupId }) => {
			if (!project?.id) {
				return;
			}

			const payload = {
				currentStep: stepId,
				activeGroupId,
			};
			const updated = await updateProject(payload);
			setProjects((prev) =>
				prev.map((p) =>
					p.id === updated.id
						? {
								id: updated.id,
								name: updated.name,
								status: updated.status,
								currentStep: updated.currentStep,
								createdAt: updated.createdAt,
								updatedAt: updated.updatedAt,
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
