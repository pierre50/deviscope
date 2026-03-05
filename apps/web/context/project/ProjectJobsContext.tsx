"use client";

import type { ProjectJob, ProjectJobResult } from "@deviscope/shared";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { apiClient } from "@/lib/api-client";
import { useUser } from "../UserContext";
import { useJobsProgress } from "./hooks/useJobsProgress";

export const useProjectJobs = (
	setAnalyses: React.Dispatch<React.SetStateAction<any[]>>,
	projectId?: string | null,
) => {
	const { profile } = useUser();

	const [jobs, setJobs] = useState<ProjectJob[]>([]);
	const [completedResult, setCompletedResult] =
		useState<ProjectJobResult | null>(null);
	const [isWaiting, setIsWaiting] = useState(false);

	const analyzeJob = useMemo(() => jobs?.[0], [jobs]);
	const isAnalyzing = !!analyzeJob && analyzeJob.status !== "COMPLETED";

	useJobsProgress({ jobs, setJobs, projectId });

	const fetchJobs = useCallback(async () => {
		if (!projectId || !profile) return;
		try {
			const res = await apiClient.get(`/projects/${projectId}/jobs`);
			setJobs(res.data || []);
			if (!res.data?.length) {
				setCompletedResult(null);
			}
		} catch (error) {
			console.error("Erreur chargement jobs:", error);
		}
	}, [projectId, profile]);

	const resetJobs = useCallback(async () => {
		if (analyzeJob?.id && analyzeJob.status === "ERROR") {
			setJobs([]);
			setIsWaiting(false);
		}
	}, [analyzeJob]);

	const handleAnalysisComplete = useCallback(
		async (job: ProjectJob) => {
			if (!projectId) return;

			try {
				const parsed =
					typeof job.result === "string"
						? JSON.parse(job.result)
						: job.result || {};

				const { analysis, autoComparison, updatedName, userError, nextStepId } =
					parsed;

				const result: ProjectJobResult = {
					analysis,
					autoComparison,
					userError,
					updatedName,
					nextStepId,
				};

				setCompletedResult(result);

				setAnalyses((prev) =>
					[analysis, autoComparison, ...prev].filter(Boolean),
				);
			} catch (err) {
				console.error("Error finalizing analysis:", err);
				toast.error("Erreur lors de la finalisation");
			} finally {
				setIsWaiting(false);
			}
		},
		[projectId, setAnalyses],
	);

	// biome-ignore lint/correctness/useExhaustiveDependencies: status trigger
	useEffect(() => {
		if (analyzeJob?.status === "COMPLETED") {
			handleAnalysisComplete(analyzeJob);
		} else if (analyzeJob?.status === "ERROR") {
			setCompletedResult({ nextStepId: "ANALYZE_ERROR" });
		}
	}, [analyzeJob?.status, analyzeJob?.id]);

	return {
		jobs,
		setJobs,
		analyzeJob,
		isAnalyzing,
		isWaiting,
		fetchJobs,
		resetJobs,
		completedResult,
		setCompletedResult,
	};
};
