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
	const isAnalyzing = !!analyzeJob;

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
			try {
				await apiClient.patch(`/projects/${projectId}/jobs/${analyzeJob.id}`, {
					processedAt: new Date().toISOString(),
				});
				setJobs([]);
				setIsWaiting(false);
			} catch (err) {
				console.error("Erreur lors du marquage du job:", err);
			}
		}
	}, [analyzeJob, projectId]);

	const handleAnalysisComplete = useCallback(
		async (job: ProjectJob) => {
			if (!projectId) return;

			try {
				await apiClient.patch(`/projects/${projectId}/jobs/${job.id}`, {
					processedAt: new Date().toISOString(),
				});

				const { analysis, autoComparison, updatedName, userError } =
					typeof job.result === "string"
						? JSON.parse(job.result)
						: job.result || {};

				const result: ProjectJobResult = {
					analysis,
					autoComparison,
					userError,
					updatedName,
				};

				setCompletedResult(result);

				setAnalyses((prev) =>
					[analysis, autoComparison, ...prev].filter(Boolean),
				);

				setIsWaiting(false);
				setJobs([]);
			} catch (err) {
				console.error("Error finalizing analysis:", err);
				toast.error("Erreur lors de la finalisation");

				setIsWaiting(false);
			}
		},
		[projectId, setAnalyses],
	);

	// biome-ignore lint/correctness/useExhaustiveDependencies: scroll needs to trigger whenever messages array updates
	useEffect(() => {
		if (analyzeJob?.status === "COMPLETED") {
			handleAnalysisComplete(analyzeJob);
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
