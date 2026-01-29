"use client";

import type { Project, ProjectJob, ProjectJobResult } from "@deviscope/shared";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { apiClient } from "@/lib/api-client";
import { useJobsProgress } from "./hooks/useJobsProgress";

export const useProjectJobs = (
	project: Project | null,
	setAnalyses: React.Dispatch<React.SetStateAction<any[]>>,
) => {
	const [jobs, setJobs] = useState<ProjectJob[]>([]);
	const [completedResult, setCompletedResult] =
		useState<ProjectJobResult | null>(null);
	const [isWaiting, setIsWaiting] = useState(false);

	const analyzeJob = useMemo(() => jobs?.[0], [jobs]);
	const isAnalyzing = !!analyzeJob;

	// Store pending promises by job ID so we can resolve them even after remount
	const pendingWaiters = useRef<
		Map<string, ((value: ProjectJobResult) => void)[]>
	>(new Map());

	useJobsProgress({ jobs, setJobs, project });

	const fetchJobs = useCallback(async () => {
		if (!project?.id) return;
		try {
			const res = await apiClient.get(`/projects/${project?.id}/jobs`);
			setJobs(res.data || []);
			if (!res.data?.length) {
				setCompletedResult(null);
			}
		} catch (error) {
			console.error("Erreur chargement jobs:", error);
		}
	}, [project?.id]);

	const waitForAnalysis = useCallback(
		(jobId?: string): Promise<ProjectJobResult> => {
			return new Promise<ProjectJobResult>((resolve) => {
				// If we already have a completed result, resolve immediately
				if (completedResult) {
					resolve(completedResult);
					return;
				}

				// Otherwise, register this resolver to be called when job completes
				const targetJobId = jobId || analyzeJob?.id;
				if (!targetJobId) {
					throw new Error("No active job to wait for");
				}

				if (!pendingWaiters.current.has(targetJobId)) {
					pendingWaiters.current.set(targetJobId, []);
				}
				pendingWaiters.current.get(targetJobId)!.push(resolve);
				setIsWaiting(true);
			});
		},
		[completedResult, analyzeJob?.id],
	);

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

				// Store the result persistently
				setCompletedResult(result);

				setAnalyses((prev) =>
					[analysis, autoComparison, ...prev].filter(Boolean),
				);

				// Resolve ALL pending waiters for this job
				const waiters = pendingWaiters.current.get(job.id) || [];
				waiters.forEach((resolve) => resolve(result));
				pendingWaiters.current.delete(job.id);

				setIsWaiting(false);
				setJobs([]); // Clear jobs to stop loading
			} catch (err) {
				console.error("Error finalizing analysis:", err);
				toast.error("Erreur lors de la finalisation");

				// Reject all pending waiters on error
				const waiters = pendingWaiters.current.get(job.id) || [];
				pendingWaiters.current.delete(job.id);
				setIsWaiting(false);
			}
		},
		[project?.id, setAnalyses],
	);

	useEffect(() => {
		if (analyzeJob?.status === "completed") {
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
		waitForAnalysis,
		completedResult,
	};
};
