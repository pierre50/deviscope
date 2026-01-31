import type {
	AnalyseProjectBody,
	Message,
	ProjectAnalysisType,
	ProjectCategory,
	ProjectJob,
} from "@deviscope/shared";
import { useEffect, useMemo } from "react";
import { toast } from "sonner";
import { useProject } from "@/context/project/ProjectProvider";
import { apiClient } from "@/lib/api-client";
import { useConversationalForm } from "../context/ConversationalFormProvider";
import { getAnalyseMessage } from "../helpers";

export const useExpertise = () => {
	const {
		refreshJobs,
		project,
		waitForAnalysis,
		completedResult,
		isAnalyzing,
	} = useProject();
	const {
		category,
		currentStep,
		loopIndexes,
		messages,
		answers,
		activeGroupId,
		path,
		handleNext,
		stepData,
	} = useConversationalForm();

	const currentAction = useMemo<ProjectAnalysisType>(() => {
		const SIMULATION_CATEGORIES = ["GLOBAL_COLLECT"];

		const lastDevisIndex = path.lastIndexOf("DEVIS_START");

		let lastSimuIndex = -1;
		for (let i = path.length - 1; i >= 0; i--) {
			if (SIMULATION_CATEGORIES.includes(path[i] as ProjectCategory)) {
				lastSimuIndex = i;
				break;
			}
		}

		if (lastDevisIndex !== -1 && lastDevisIndex > lastSimuIndex) {
			return "quote_analysis";
		}

		if (lastSimuIndex !== -1) {
			return "simulation";
		}

		return "initial";
	}, [path]);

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
		const newJob: ProjectJob = enqueueResponse.data as ProjectJob;

		if (!newJob?.id) throw new Error("DB Job ID non reçu");

		// Refetch les jobs au lieu de mettre à jour le state manuellement
		await refreshJobs();

		return newJob.id;
	};

	const handleCompleteAnalysis = (result: any) => {
		const newMessages = [...messages];
		const successMessage: Message = {
			id: crypto.randomUUID(),
			role: "bot",
			content: getAnalyseMessage(result.analysis.type, result.analysis.data),
			type: "text",
			stepId: currentStep,
			groupId: activeGroupId,
		};
		newMessages.push(successMessage);
		handleNext(stepData.nextStep, {
			value: "ANALYZE_DONE",
			messages: newMessages,
		});

		toast.success("Expertise terminée !");
		console.log("Résultat reçu :", result);
	};

	const handleStartExpertise = async () => {
		if (!project?.id) return toast.error("Erreur de session");

		try {
			toast.info("Analyse lancée...");

			// 1. Create the job FIRST
			const jobId = await createAnalysisJob();

			// 2. THEN start waiting with the job ID
			const analysisPromise = waitForAnalysis(jobId);

			// 3. Wait for the job to complete
			const result = await analysisPromise;

			// 4. All done! Process the final result
			handleCompleteAnalysis(result);
		} catch (err) {
			console.error("Expertise error:", err);
			toast.error("Impossible de lancer ou de terminer l'analyse");
		}
	};

	// biome-ignore lint/correctness/useExhaustiveDependencies: onmounted init step
	useEffect(() => {
		if (completedResult && !isAnalyzing) {
			handleCompleteAnalysis(completedResult);
		}
	}, [completedResult, isAnalyzing]);

	return {
		handleStartExpertise,
	};
};
