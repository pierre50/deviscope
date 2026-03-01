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

	const lastSeenIndexRef = useRef(0);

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
			return { ...prev, analysesRemaining };
		});

		await refreshJobs();

		return job.id;
	};

	const handleCompleteAnalysis = (result: ProjectJobResult) => {
		if (result.userError) {
			const successMessage: Message = {
				id: crypto.randomUUID(),
				role: "bot",
				content: result.userError,
				type: "text",
				metadata: {
					analysisId: result.analysis?.id,
					type: result.analysis?.type,
				},
				stepId: currentStep,
				groupId: activeGroupId,
			};
			const newMessages = [...messages, successMessage];

			const firstAnswsers =
				answers?.[activeGroupId]?.["START"] ||
				answers?.[activeGroupId]?.["AFTER_ANALYSIS_HUB"];
			const getLastInputStepId =
				firstAnswsers?.[0] === "QUOTE_ANALYZE"
					? "QUOTE_COLLECT"
					: "INFO_COLLECT";
			handleNext(getLastInputStepId, { messages: newMessages });
		} else {
			handleNext(stepData.nextStep, {
				value: result.analysis.id,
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

	// Reset lastSeenIndex quand le job démarre/termine
	useEffect(() => {
		if (!isAnalyzing) {
			lastSeenIndexRef.current = 0;
		}
	}, [isAnalyzing]);

	// Affiche les messages intermédiaires depuis job.messages[]
	// biome-ignore lint/correctness/useExhaustiveDependencies: onmounted init step
	useEffect(() => {
		if (!isAnalyzing || !analyzeJob?.messages?.length) return;

		const newEntries = analyzeJob.messages.slice(lastSeenIndexRef.current);
		if (!newEntries.length) return;

		setMessages((prev) => {
			const toAdd = newEntries.filter(
				(msg: Message) => msg && !prev.some((m) => m.id === msg.id),
			);

			if (!toAdd.length) return prev;

			return [
				...prev,
				...toAdd.map((msg) => ({
					...msg,
					id: msg.id ?? crypto.randomUUID(),
					isStreaming: true,
				})),
			];
		});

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
