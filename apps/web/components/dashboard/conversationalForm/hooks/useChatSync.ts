import { useCallback } from "react";
import { toast } from "sonner";
import { useProjects } from "@/context/ProjectsContext";
import { useUser } from "@/context/UserContext";
import { apiClient } from "@/lib/api-client";
import type { SyncChatStateFn } from "@/types/project";

interface UseChatSyncProps {
	projectId?: string;
}

export const useChatSync = ({ projectId }: UseChatSyncProps) => {
	const { refreshProjects } = useProjects();
	const userContext = useUser();

	const isGuest = !projectId && !userContext?.profile;

	const syncChatState: SyncChatStateFn = useCallback(
		async (step, answers, messages, path, loopIndexes) => {
			const chatState = {
				currentStep: step,
				answers,
				path,
				loopIndexes,
				messages: messages.filter((message) => message.type !== "options"),
			};

			if (!projectId) {
				if (isGuest) {
					localStorage.setItem(
						"temp_deviscope_project",
						JSON.stringify(chatState),
					);
				}
				return;
			}

			try {
				await apiClient.patch(`/projects/${projectId}`, {
					chatState,
				});
				// Optionnel : rafraîchir seulement si nécessaire
				// refreshProjects();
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
		},
		[projectId, isGuest],
	);

	return {
		syncChatState,
	};
};
