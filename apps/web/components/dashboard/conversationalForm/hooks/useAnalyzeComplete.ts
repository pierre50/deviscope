import type { Message } from "@deviscope/shared";
import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { useProject } from "@/context/project/ProjectProvider";
import { apiClient } from "@/lib/api-client";
import { useConversationalForm } from "../context/ConversationalFormProvider";
import { getAnalyseMessage } from "../helpers";

export const useAnalyzeComplete = () => {
	const { setAnalyses, analyzeJob, project } = useProject();

	const hasHandledCompletion = useRef(false);

	const { currentStep, messages, activeGroupId, stepData, handleNext } =
		useConversationalForm();

	const handleAnalysisComplete = async (analyzeJob: any) => {
		try {
			await apiClient.patch(`/projects/${project?.id}/jobs/${analyzeJob.id}`, {
				processedAt: new Date().toISOString(),
			});

			hasHandledCompletion.current = true;

			const { analysis, autoComparison } =
				typeof analyzeJob.result === "string"
					? JSON.parse(analyzeJob.result)
					: analyzeJob.result || {};

			setAnalyses((prev) =>
				[analysis, autoComparison, ...prev].filter(Boolean),
			);

			const newMessages = [...messages];
			const successMessage: Message = {
				id: crypto.randomUUID(),
				role: "bot",
				content: getAnalyseMessage(analysis.type, analysis.data),
				type: "text",
				stepId: currentStep,
				groupId: activeGroupId,
			};
			newMessages.push(successMessage);
			handleNext(stepData.nextStep, {
				value: "ANALYZE_DONE",
				messages: newMessages,
			});
		} catch (err) {
			toast.error("Erreur lors de la finalisation de l'analyse");
		}
	};

	// biome-ignore lint/correctness/useExhaustiveDependencies: onmounted init step
	useEffect(() => {
		if (analyzeJob?.status === "completed" && !hasHandledCompletion.current) {
			hasHandledCompletion.current = true;

			handleAnalysisComplete(analyzeJob);
		}
	}, [analyzeJob?.status]);
};
