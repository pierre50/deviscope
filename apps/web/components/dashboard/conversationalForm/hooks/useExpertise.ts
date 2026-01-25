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
	ProjectJob,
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
	projectId?: string;
	addMessage: AddMessageFn;
	askStep: AskStepFn;
	syncChatState: SyncChatStateFn;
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
	projectId,
}: UseExpertiseProps) => {
	const { refreshJobs } = useProject();

	const createAnalysisJob = async (): Promise<string> => {
		if (!projectId) throw new Error("Project ID manquant");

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

		const enqueueResponse = await apiClient.post(
			`/projects/${projectId}/analyze`,
			projectPayload,
		);
		const newJob: ProjectJob = enqueueResponse.data as ProjectJob;

		if (!newJob?.id) throw new Error("DB Job ID non reçu");

		// Refetch les jobs au lieu de mettre à jour le state manuellement
		await refreshJobs();

		return newJob.id;
	};

	const handleStartExpertise = async () => {
		if (!projectId) return toast.error("Erreur de session");

		try {
			await createAnalysisJob();
		} catch (err) {
			toast.error("Impossible de lancer l'analyse");
		}
	};

	return {
		handleStartExpertise,
	};
};
