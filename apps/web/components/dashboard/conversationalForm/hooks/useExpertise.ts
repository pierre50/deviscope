import type { StepId } from "@/config/steps";
import { useProjects } from "@/context/ProjectContext";
import { apiClient } from "@/lib/api-client";
import type { Message, ProjectFile } from "../types";

interface UseExpertiseProps {
	messages: Message[];
	setCurrentStep: React.Dispatch<React.SetStateAction<StepId>>;
	answers: Record<string, any>;
	files: ProjectFile[];
	setFiles: React.Dispatch<React.SetStateAction<ProjectFile[]>>;
	projectId?: string;
	addMessage: (
		role: "bot" | "user",
		payload: { content?: any; options?: any[]; fileData?: any },
		type?: "text" | "options" | "file",
	) => void;
	askStep: (stepId: StepId, currentMessages: Message[]) => Message[];
	syncChatState: (
		step: StepId,
		currentAnswers: any,
		currentMessages: Message[],
	) => Promise<void>;
	setIsAnalyzing: React.Dispatch<React.SetStateAction<boolean>>;
}

export const useExpertise = ({
	messages,
	setCurrentStep,
	answers,
	files,
	setFiles,
	projectId,
	addMessage,
	askStep,
	syncChatState,
	setIsAnalyzing,
}: UseExpertiseProps) => {
	const { refreshProjects } = useProjects();

	const handleStartExpertise = async () => {
		setIsAnalyzing(true);

		const newFiles = files.filter(
			(f) => f.status === "success" || f.status === "uploading",
		);

		const allFilesContext = files.map((f) => ({
			id: f.id,
			name: f.name,
			url: f.url,
			type: f.type,
		}));

		const projectPayload = {
			category: answers["START"],
			answers: answers,
			newFilesIds: newFiles.map((f) => f.id),
			allFiles: allFilesContext,
			timestamp: new Date().toISOString(),
		};

		console.log("🚀 Lancement de l'analyse IA (Comparaison incluse)...");

		try {
			const response = await apiClient.post(
				`/projects/${projectId}/analyze`,
				projectPayload,
			);
			const aiData = response.data;

			setFiles((prev) => prev.map((f) => ({ ...f, status: "success" })));

			let updatedMessages = messages.filter((m) => m.type !== "options");

			if (aiData.messages && Array.isArray(aiData.messages)) {
				for (const aiMsg of aiData.messages) {
					updatedMessages = [
						...updatedMessages,
						{
							role: "bot",
							type: aiMsg.type || "text",
							content: aiMsg.content,
							fileData: aiMsg.fileData,
						},
					];
				}
			}

			const finalMessages = askStep("LOOP_WAITING", updatedMessages);
			setCurrentStep("LOOP_WAITING");

			await syncChatState("LOOP_WAITING", answers, finalMessages);
			await refreshProjects();

			console.log("✅ Expertise terminée");
		} catch (error) {
			console.error("❌ Erreur expertise:", error);
			addMessage("bot", {
				content:
					"Désolé, l'IA n'a pas pu analyser vos documents pour le moment.",
			});
		} finally {
			setIsAnalyzing(false);
		}
	};

	return {
		handleStartExpertise,
	};
};
