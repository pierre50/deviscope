import { toast } from "sonner";
import { useProjects } from "@/context/ProjectContext";
import { apiClient } from "@/lib/api-client";
import type { SyncChatStateFn } from "@/types/project";

interface UseChatSyncProps {
	projectId?: string;
}

export const useChatSync = ({ projectId }: UseChatSyncProps) => {
	const { refreshProjects } = useProjects();

	const syncChatState: SyncChatStateFn = async (
		step,
		answers,
		messages,
		path,
		loopIndexes,
	) => {
		if (!projectId) {
			return;
		}

		try {
			const chatState = {
				currentStep: step,
				answers,
				path,
				loopIndexes,
				messages: messages.filter((message) => message.type !== "options"),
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
