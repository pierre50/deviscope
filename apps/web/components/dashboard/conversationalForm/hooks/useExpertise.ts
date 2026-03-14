import type {
	AnalyseProjectBody,
	Message,
	ProjectJob,
	ProjectJobResult,
} from "@deviscope/shared";
import { useEffect } from "react";
import { toast } from "sonner";
import { useProject } from "@/context/project/ProjectProvider";
import { useUser } from "@/context/UserContext";
import { apiClient } from "@/lib/api-client";
import { useConversationalForm } from "../context/ConversationalFormProvider";

export const useExpertise = () => {
	const { setProfile } = useUser();
	const {
		refreshJobs,
		project,
		completedResult,
		simulationJob,
		setCompletedResult,
		setJobs,
	} = useProject();
	const {
		currentStep,
		activeGroupId,
		handleNext,
		stepData,
		enqueue,
		waitForQueue,
		markJobCompleted,
	} = useConversationalForm();

	const createAnalysisJob = async (): Promise<string> => {
		if (!project?.id) throw new Error("Project ID manquant");

		const projectPayload: AnalyseProjectBody = {
			type: "simulation",
			autoComparison: false,
			chatContext: {
				activeGroupId,
				currentStep,
			},
		};

		const enqueueResponse = await apiClient.post(
			`/projects/${project.id}/analyze`,
			projectPayload,
		);

		const { job, analysesRemaining } = enqueueResponse.data as {
			job: ProjectJob;
			analysesRemaining: number;
		};

		if (!job?.id) throw new Error("DB Job ID non reçu");

		setProfile((prev) => {
			if (!prev) return prev;
			return { ...prev, analysesRemaining };
		});

		await refreshJobs();

		return job.id;
	};

	const handleCompleteAnalysis = (result: ProjectJobResult) => {
		handleNext(result.nextStepId || stepData.nextStep);
	};

	const handleStartExpertise = async () => {
		if (!project?.id) {
			return toast.error("Erreur de session");
		}

		try {
			toast.info("Analyse lancée...");
			await createAnalysisJob();
		} catch (err) {
			console.error("Expertise error:", err);
			toast.error("Impossible de lancer ou de terminer l'analyse");
		}
	};

	// biome-ignore lint/correctness/useExhaustiveDependencies: onmounted init step
	useEffect(() => {
		if (!simulationJob?.messages?.length) return;
		enqueue(simulationJob.messages as Message[]);
	}, [simulationJob?.messages]);

	// biome-ignore lint/correctness/useExhaustiveDependencies: onmounted init step
	useEffect(() => {
		if (completedResult) {
			markJobCompleted();
			waitForQueue().then(() => {
				handleCompleteAnalysis(completedResult);
				setCompletedResult(null);
				setJobs([]);
			});
		}
	}, [completedResult]);

	return {
		handleStartExpertise,
	};
};
