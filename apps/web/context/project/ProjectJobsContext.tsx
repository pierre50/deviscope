"use client";

import type { Project, ProjectJob } from "@deviscope/shared";
import { useCallback, useMemo, useState } from "react";
import { apiClient } from "@/lib/api-client";
import { useJobsProgress } from "./hooks/useJobsProgress";

export const useProjectJobs = (project: Project | null) => {
	const [jobs, setJobs] = useState<ProjectJob[]>([]);

	const analyzeJob = useMemo(() => jobs?.[0], [jobs]);
	const isAnalyzing = !!analyzeJob;

	useJobsProgress({ jobs, setJobs, project });

	const fetchJobs = useCallback(async () => {
		if (!project?.id) {
			return;
		}
		try {
			const res = await apiClient.get(`/projects/${project?.id}/jobs`);
			setJobs(res.data || []);
		} catch (error) {
			console.error("Erreur chargement jobs:", error);
		}
	}, [project?.id]);

	return { jobs, setJobs, analyzeJob, isAnalyzing, fetchJobs };
};
