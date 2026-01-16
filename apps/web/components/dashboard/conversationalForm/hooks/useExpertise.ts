import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { StepId } from "@/config/steps";
import { useProjects } from "@/context/ProjectsContext";
import { useUser } from "@/context/UserContext";
import { apiClient } from "@/lib/api-client";
import type {
	AddMessageFn,
	AskStepFn,
	LoopIndexes,
	Message,
	ProjectAnswers,
	ProjectFile,
	SyncChatStateFn,
} from "@/types/project";

interface UseExpertiseProps {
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
	loopIndexes,
	path,
	messages,
	currentStep,
	setCurrentStep,
	answers,
	files,
	setFiles,
	projectId,
	askStep,
	syncChatState,
	setIsAnalyzing,
}: UseExpertiseProps) => {
	const { refreshProjects } = useProjects();

	const handleStartExpertise = async () => {
		if (!projectId) {
			toast.error("Erreur de session", {
				description:
					"Le projet n'a pas pu être initialisé. Veuillez réessayer.",
			});
			return;
		}

		setIsAnalyzing(true);

		const newFiles = files.filter(
			(file) => file.status === "success" || file.status === "uploading",
		);

		const allFilesContext = files.map((file) => ({
			id: file.id,
			name: file.name,
			url: file.url,
			type: file.type,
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
							id: crypto.randomUUID(),
							role: "bot",
							type: aiMsg.type || "text",
							stepId: currentStep,
							content: aiMsg.content,
							fileData: aiMsg.fileData,
						},
					];
				}
			}

			const finalMessages = askStep("LOOP_WAITING", updatedMessages);
			setCurrentStep("LOOP_WAITING");

			await syncChatState(
				"LOOP_WAITING",
				answers,
				finalMessages,
				path,
				loopIndexes,
			);
			await refreshProjects();

			console.log("Expertise terminée");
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
