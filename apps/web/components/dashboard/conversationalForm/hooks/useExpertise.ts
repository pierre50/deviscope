import type {
	AnalyseProjectBody,
	Message,
	ProjectAnalysisType,
	ProjectJob,
	ProjectJobResult,
} from "@deviscope/shared";
import { useEffect, useMemo } from "react";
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
		analyzeJob,
		setCompletedResult,
		setJobs,
	} = useProject();
	const {
		currentStep,
		messages,
		activeGroupId,
		handleNext,
		stepData,
		enqueue,
		waitForQueue,
		markJobCompleted,
	} = useConversationalForm();

	const currentAction = useMemo<ProjectAnalysisType>(() => {
		const typed = messages.find(
			(message) =>
				message.groupId === activeGroupId &&
				message.role === "bot" &&
				["QUOTE_COLLECT", "INFO_COLLECT"].includes(message.stepId),
		);
		return typed?.stepId === "QUOTE_COLLECT" ? "quote_analysis" : "simulation";
	}, [activeGroupId, messages]);

	const createAnalysisJob = async (): Promise<string> => {
		if (!project?.id) throw new Error("Project ID manquant");

		const projectPayload: AnalyseProjectBody = {
			type: currentAction,
			activeGroupId,
			currentStep,
			autoComparison: true,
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

	// Un seul handler pour tous les cas — nextStepId vient du back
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
		if (!analyzeJob?.messages?.length) return;
		enqueue(analyzeJob.messages as Message[]);
	}, [analyzeJob?.messages]);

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
