import type {
	AddMessageFn,
	AnalyseProjectBody,
	AskStepFn,
	LoopIndexes,
	Message,
	ProjectAnalysisType,
	ProjectAnswers,
	ProjectCategory,
	ProjectFile,
	StepId,
	SyncChatStateFn,
} from "@deviscope/shared";
import { toast } from "sonner";
import { useProject } from "@/context/ProjectContext";
import { apiClient } from "@/lib/api-client";

interface UseExpertiseProps {
	activeGroupId: string;
	category: ProjectCategory;
	currentAction: ProjectAnalysisType;
	loopIndexes: LoopIndexes;
	path: StepId[];
	messages: Message[];
	currentStep: StepId;
	setCurrentStep: React.Dispatch<React.SetStateAction<StepId>>;
	answers: ProjectAnswers;
	files: ProjectFile[];
	setFiles: React.Dispatch<React.SetStateAction<ProjectFile[]>>;
	projectId?: string;
	addMessage: AddMessageFn;
	askStep: AskStepFn;
	syncChatState: SyncChatStateFn;
	setIsAnalyzing: React.Dispatch<React.SetStateAction<boolean>>;
}

export const useExpertise = ({
	activeGroupId,
	category,
	currentAction,
	loopIndexes,
	path,
	messages,
	currentStep,
	answers,
	setFiles,
	projectId,
	setIsAnalyzing,
}: UseExpertiseProps) => {
	const { setAnalyses } = useProject();
	const handleStartExpertise = async () => {
		if (!projectId) {
			toast.error("Erreur de session", {
				description:
					"Le projet n'a pas pu être initialisé. Veuillez réessayer.",
			});
			return;
		}

		setIsAnalyzing(true);

		const projectPayload: AnalyseProjectBody = {
			category,
			type: currentAction,
			chatState: {
				answers,
				messages,
				activeGroupId,
				path,
				currentStep,
				loopIndexes,
			},
		};

		try {
			const response = await apiClient.post(
				`/projects/${projectId}/analyze`,
				projectPayload,
			);
			const aiData = response.data;

			setAnalyses((prev) => [aiData, ...prev]);

			setFiles((prev) => prev.map((f) => ({ ...f, status: "success" })));

			let updatedMessages = messages.filter((m) => m.type !== "options");

			if (aiData.messages && Array.isArray(aiData.messages)) {
				for (const aiMsg of aiData.messages) {
					updatedMessages = [
						...updatedMessages,
						{
							id: crypto.randomUUID(),
							role: "bot",
							groupId: activeGroupId,
							type: aiMsg.type || "text",
							stepId: currentStep,
							content: aiMsg.content,
							fileData: aiMsg.fileData,
						},
					];
				}
			}

			return { updatedMessages, answers };
		} catch (error) {
			console.error("Erreur expertise:", error);

			toast.error("Analyse interrompue", {
				description:
					"Le serveur d'IA n'a pas pu traiter vos documents. Veuillez réessayer.",
				duration: 5000,
			});
		} finally {
			setIsAnalyzing(false);
		}
	};

	return {
		handleStartExpertise,
	};
};
