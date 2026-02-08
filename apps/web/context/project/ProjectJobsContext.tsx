"use client";

import type { Project, ProjectJob, ProjectJobResult } from "@deviscope/shared";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { apiClient } from "@/lib/api-client";
import { useUser } from "../UserContext";
import { useJobsProgress } from "./hooks/useJobsProgress";

export const useProjectJobs = (
	project: Project | null,
	setAnalyses: React.Dispatch<React.SetStateAction<any[]>>,
) => {
	const { profile } = useUser();
	const [jobs, setJobs] = useState<ProjectJob[]>([]);
	const [completedResult, setCompletedResult] =
		useState<ProjectJobResult | null>(null);
	const [isWaiting, setIsWaiting] = useState(false);

	const analyzeJob = useMemo(() => jobs?.[0], [jobs]);
	const isAnalyzing = !!analyzeJob;

	useJobsProgress({ jobs, setJobs, project });

	const fetchJobs = useCallback(async () => {
		if (!project?.id || !profile) return;
		try {
			const res = await apiClient.get(`/projects/${project?.id}/jobs`);
			setJobs(res.data || []);
			if (!res.data?.length) {
				setCompletedResult(null);
			}
		} catch (error) {
			console.error("Erreur chargement jobs:", error);
		}
	}, [project?.id, profile]);

	const resetJobs = useCallback(async () => {
		if (analyzeJob?.id && analyzeJob.status === "ERROR") {
			try {
				await apiClient.patch(
					`/projects/${project?.id}/jobs/${analyzeJob.id}`,
					{
						processedAt: new Date().toISOString(),
					},
				);
				setJobs([]);
				setIsWaiting(false);
			} catch (err) {
				console.error("Erreur lors du marquage du job:", err);
			}
		}
	}, [analyzeJob, project?.id]);

	const handleAnalysisComplete = useCallback(
		async (job: ProjectJob) => {
			if (!project?.id) return;

			try {
				await apiClient.patch(`/projects/${project?.id}/jobs/${job.id}`, {
					processedAt: new Date().toISOString(),
				});

				const { analysis, autoComparison } =
					typeof job.result === "string"
						? JSON.parse(job.result)
						: job.result || {};

				const result: ProjectJobResult = { analysis, autoComparison };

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
		[project?.id, setAnalyses],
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
