import { toast } from "sonner";
import type { StepId } from "@/config/steps";
import { useProjects } from "@/context/ProjectContext";
import { apiClient } from "@/lib/api-client";
import type { Message, ProjectAnswers } from "@/types/project";

interface UseChatSyncProps {
	projectId?: string;
}

export const useChatSync = ({ projectId }: UseChatSyncProps) => {
	const { refreshProjects } = useProjects();

	const syncChatState = async (
		step: StepId,
		currentAnswers: ProjectAnswers,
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
				chatState,
			});
			refreshProjects();
			console.log("Projet synchronisé");
		} catch (err) {
			toast.error(
				"Problème de connexion : votre progression n'a pas pu être sauvegardée.",
				{
					description:
						"Vérifiez votre internet ou réessayez d'envoyer votre réponse.",
					duration: 4000,
				},
			);
			console.error("Erreur synchro", err);
		}
	};

	return {
		syncChatState,
	};
};
