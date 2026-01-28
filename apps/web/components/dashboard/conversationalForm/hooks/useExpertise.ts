import type {
	AnalyseProjectBody,
	ProjectAnalysisType,
	ProjectCategory,
	ProjectJob,
} from "@deviscope/shared";
import { useMemo } from "react";
import { toast } from "sonner";
import { useProject } from "@/context/project/ProjectProvider";
import { apiClient } from "@/lib/api-client";
import { useConversationalForm } from "../context/ConversationalFormProvider";

export const useExpertise = () => {
	const { refreshJobs, project } = useProject();
	const {
		category,
		currentStep,
		loopIndexes,
		messages,
		answers,
		activeGroupId,
		path,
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

	const handleStartExpertise = async () => {
		if (!project?.id) return toast.error("Erreur de session");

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
