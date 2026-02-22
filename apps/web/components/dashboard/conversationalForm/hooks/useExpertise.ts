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
		setCompletedResult,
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
			const getLastInputStepId =
				answers?.[activeGroupId]?.["START"]?.[0] === "HAS_DOCS"
					? "DEVIS_START"
					: "GLOBAL_COLLECT";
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

	return {
		handleStartExpertise,
	};
};
