import type { StepId } from "@/config/steps";
import { useProjects } from "@/context/ProjectContext";
import { apiClient } from "@/lib/api-client";
import type { Message } from "../types";

interface UseChatSyncProps {
	projectId?: string;
}

export const useChatSync = ({ projectId }: UseChatSyncProps) => {
	const { refreshProjects } = useProjects();

	const syncChatState = async (
		step: StepId,
		currentAnswers: any,
		currentMessages: Message[],
	) => {
		if (!projectId) {
			return;
		}

		try {
			const chatState = {
				currentStep: step,
				answers: currentAnswers,
				messages: currentMessages.filter((m) => m.type !== "options"),
			};

			await apiClient.patch(`/projects/${projectId}`, {
				chat_state: chatState,
			});
			refreshProjects();
			console.log("✅ Projet synchronisé");
		} catch (err) {
			console.error("❌ Erreur synchro", err);
		}
	};

	return {
		syncChatState,
	};
};
