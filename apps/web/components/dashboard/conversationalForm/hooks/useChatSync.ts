import type { SyncChatStateFn } from "@deviscope/shared";
import { useCallback } from "react";
import { useUser } from "@/context/UserContext";
import { useUpdateProject } from "../../hooks/useUpdateProject";

interface UseChatSyncProps {
	projectId?: string;
}

export const useChatSync = ({ projectId }: UseChatSyncProps) => {
	const userContext = useUser();
	const { updateProject } = useUpdateProject(projectId);
	const isGuest = !projectId && !userContext?.profile;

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

			if (!projectId) {
				if (isGuest) {
					localStorage.setItem(
						"temp_deviscope_project",
						JSON.stringify(payload),
					);
				}
				return;
			}
			updateProject(payload);
		},
		[projectId, isGuest, updateProject],
	);

	return {
		syncChatState,
	};
};
