import type {
	AnalyseProjectBody,
	Message,
	ProjectAnalysisType,
	ProjectJob,
} from "@deviscope/shared";
import { useEffect, useMemo } from "react";
import { toast } from "sonner";
import { useProject } from "@/context/project/ProjectProvider";
import { useUser } from "@/context/UserContext";
import { apiClient } from "@/lib/api-client";
import { useConversationalForm } from "../context/ConversationalFormProvider";
import { getAnalyseMessage } from "../helpers";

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
		category,
		currentStep,
		loopIndexes,
		messages,
		setMessages,
		answers,
		activeGroupId,
		path,
		handleNext,
		stepData,
	} = useConversationalForm();

	const currentAction = useMemo<ProjectAnalysisType>(() => {
		const firstAnswsers =
			answers?.[activeGroupId]?.["START"] ||
			answers?.[activeGroupId]?.["AFTER_ANALYSIS_HUB"];
		return firstAnswsers?.[0] === "QUOTE_ANALYZE"
			? "quote_analysis"
			: "simulation";
	}, [answers, activeGroupId]);

	const createAnalysisJob = async (): Promise<string> => {
		if (!project?.id) throw new Error("Project ID manquant");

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

			return {
				...prev,
				analysesRemaining,
			};
		});

		await refreshJobs();

		return job.id;
	};

	const handleCompleteAnalysis = (result: any) => {
		const successMessage: Message = {
			id: crypto.randomUUID(),
			role: "bot",
			content:
				result.userError ||
				getAnalyseMessage(result.analysis.type, result.analysis.data),
			type: "text",
			metadata: {
				analysisId: result.analysis?.id,
				type: result.analysis?.type,
			},
			stepId: currentStep,
			groupId: activeGroupId,
		};
		const newMessages = [...messages, successMessage];
		if (result.userError) {
			const firstAnswsers =
				answers?.[activeGroupId]?.["START"] ||
				answers?.[activeGroupId]?.["AFTER_ANALYSIS_HUB"];
			const getLastInputStepId =
				firstAnswsers?.[0] === "QUOTE_ANALYZE"
					? "QUOTE_COLLECT"
					: "INFO_COLLECT";
			handleNext(getLastInputStepId, {
				messages: newMessages,
			});
		} else {
			handleNext(stepData.nextStep, {
				value: result.analysis.id,
				messages: newMessages,
				name: result.updatedName,
			});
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

	// biome-ignore lint/correctness/useExhaustiveDependencies: onmounted init step
	useEffect(() => {
		if (completedResult && !isAnalyzing) {
			handleCompleteAnalysis(completedResult);
			setCompletedResult(null);
		}
	}, [completedResult, isAnalyzing]);

	// biome-ignore lint/correctness/useExhaustiveDependencies: onmounted init step
	useEffect(() => {
		const partialMsg = analyzeJob?.result?.message;

		if (
			isAnalyzing &&
			partialMsg &&
			analyzeJob.progress < 100 &&
			!messages.some((m) => m.id === partialMsg.id)
		) {
			setMessages((prev) => [
				...prev,
				{
					...partialMsg,
					id: partialMsg.id ?? crypto.randomUUID(),
					isStreaming: true,
				} as Message,
			]);
		}
	}, [analyzeJob, isAnalyzing]);

	return {
		handleStartExpertise,
	};
};
