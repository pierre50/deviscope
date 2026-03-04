import type {
	AnalyseProjectBody,
	Message,
	ProjectAnalysisType,
	ProjectJob,
	ProjectJobResult,
} from "@deviscope/shared";
import { useEffect, useMemo, useRef } from "react";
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
		isAnalyzing,
		analyzeJob,
		setCompletedResult,
	} = useProject();
	const {
		currentStep,
		messages,
		activeGroupId,
		handleNext,
		stepData,
		enqueue,
	} = useConversationalForm();

	const lastSeenIndexRef = useRef(0);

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
		if (result.userError) {
			const typed = messages.find(
				(message) =>
					message.groupId === activeGroupId &&
					message.role === "bot" &&
					["QUOTE_COLLECT", "INFO_COLLECT"].includes(message.stepId),
			);
			handleNext(typed?.stepId || "INFO_COLLECT");
		} else {
			handleNext(stepData.nextStep);
		}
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

	// Reset lastSeenIndex quand le job démarre/termine
	useEffect(() => {
		if (!isAnalyzing) {
			lastSeenIndexRef.current = 0;
		}
	}, [isAnalyzing]);

	// Enqueue les nouveaux messages intermédiaires
	// biome-ignore lint/correctness/useExhaustiveDependencies: onmounted init step
	useEffect(() => {
		if (!isAnalyzing || !analyzeJob?.messages?.length) return;

		const newEntries = (analyzeJob.messages as Message[]).slice(
			lastSeenIndexRef.current,
		);
		if (!newEntries.length) return;

		enqueue(newEntries);
		lastSeenIndexRef.current = analyzeJob.messages.length;
	}, [analyzeJob?.messages, isAnalyzing]);

	// biome-ignore lint/correctness/useExhaustiveDependencies: onmounted init step
	useEffect(() => {
		if (completedResult && !isAnalyzing) {
			handleCompleteAnalysis(completedResult);
			setCompletedResult(null);
		}
	}, [completedResult, isAnalyzing]);

	return {
		handleStartExpertise,
	};
};
