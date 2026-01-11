import type { StepId } from "@/config/steps";
import { useProjects } from "@/context/ProjectContext";
import { apiClient } from "@/lib/api-client";
import type { Message, UploadedFile } from "../types";

interface UseExpertiseProps {
	messages: Message[];
	setCurrentStep: React.Dispatch<React.SetStateAction<StepId>>;
	answers: Record<string, any>;
	uploadedFiles: UploadedFile[];
	setUploadedFiles: React.Dispatch<React.SetStateAction<UploadedFile[]>>;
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
	uploadedFiles,
	setUploadedFiles,
	projectId,
	addMessage,
	askStep,
	syncChatState,
	setIsAnalyzing,
}: UseExpertiseProps) => {
	const { refreshProjects } = useProjects();

	const handleStartExpertise = async () => {
		setIsAnalyzing(true);

		const selectedCategory = answers["START"];
		const filesToAnalyze = uploadedFiles.filter((f) => f.status === "pending");

		const projectPayload = {
			category: selectedCategory,
			details: Object.entries(answers).reduce(
				(acc, [step, val]) => {
					acc[step] = Array.isArray(val) ? val.join(" | ") : val;
					return acc;
				},
				{} as Record<string, string>,
			),
			newFiles: filesToAnalyze.map((f) => ({
				name: f.file.name,
				date: f.uploadedAt.toISOString(),
			})),
			allFilesCount: uploadedFiles.length,
			userNotes: Object.entries(answers)
				.filter(([key]) => key.includes("DETAIL") || key.includes("ANALYZE"))
				.flatMap(([_, val]) => val),
			timestamp: new Date().toISOString(),
		};

		console.log("🚀 Lancement de l'analyse IA...");

		try {
			const response = await apiClient.post(
				`/projects/${projectId}/analyze`,
				projectPayload,
			);
			const aiData = response.data;

			setUploadedFiles((prev) =>
				prev.map((f) => ({ ...f, status: "analyzed" })),
			);

			let updatedMessages = messages.filter((m) => m.type !== "options");

			for (const aiMsg of aiData.messages) {
				updatedMessages = [
					...updatedMessages,
					{
						role: "bot" as const,
						type: aiMsg.type,
						content: aiMsg.content,
						fileData: aiMsg.fileData,
					},
				];
			}

			const finalMessages = askStep("LOOP_WAITING", updatedMessages);
			setCurrentStep("LOOP_WAITING");

			await syncChatState("LOOP_WAITING", answers, finalMessages);

			await refreshProjects();

			console.log("✅ Expertise terminée et sauvegardée");
		} catch (error) {
			console.error("❌ Erreur expertise:", error);
			addMessage("bot", {
				content: "Désolé, une erreur est survenue lors de l'analyse IA.",
			});
		} finally {
			setIsAnalyzing(false);
		}
	};

	return {
		handleStartExpertise,
	};
};
