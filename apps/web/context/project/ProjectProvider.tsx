"use client";

import type { Project } from "@deviscope/shared";
import type React from "react";
import { useCallback, useContext, useEffect, useState } from "react";
import { toast } from "sonner";
import { apiClient } from "@/lib/api-client";
import { useProjectAnalysis } from "./ProjectAnalysisContext";
import {
	fallbackProjectContext,
	ProjectContext,
	type ProjectContextType,
} from "./ProjectContext";
import { useProjectFiles } from "./ProjectFilesContext";
import { useProjectJobs } from "./ProjectJobsContext";

export function ProjectProvider({
	children,
	projectId,
}: {
	children: React.ReactNode;
	projectId: string;
}) {
	const [project, setProject] = useState<Project | null>(null);
	const [loading, setLoading] = useState(true);
	const [isUpdating, setIsUpdating] = useState(false);

	const { files, setFiles, fetchFiles } = useProjectFiles(projectId);
	const { analyses, setAnalyses, fetchAnalyses } =
		useProjectAnalysis(projectId);
	const {
		jobs,
		setJobs,
		analyzeJob,
		isAnalyzing,
		isWaiting,
		fetchJobs,
		waitForAnalysis,
		completedResult,
	} = useProjectJobs(project, setAnalyses);

	const refreshProject = useCallback(async () => {
		setLoading(true);
		try {
			await Promise.all([
				apiClient
					.get(`/projects/${projectId}`)
					.then((res) => setProject(res.data)),
				fetchJobs(),
				fetchFiles(),
				fetchAnalyses(),
			]);
		} catch (error) {
			console.error("Erreur chargement projet:", error);
		} finally {
			setLoading(false);
		}
	}, [projectId, fetchJobs, fetchFiles, fetchAnalyses]);

	const updateProject = useCallback(
		async (payload: Partial<Project>) => {
			if (!projectId) return;

			setIsUpdating(true);
			try {
				const response = await apiClient.patch(
					`/projects/${projectId}`,
					payload,
				);
				const updatedProject = response.data;
				setProject(updatedProject);
				return updatedProject;
			} catch (err) {
				console.error("Erreur update project:", err);
				toast.error("Impossible de sauvegarder les modifications.");
				throw err;
			} finally {
				setIsUpdating(false);
			}
		},
		[projectId],
	);

	useEffect(() => {
		if (projectId) {
			refreshProject();
		}
	}, [projectId, refreshProject]);

	const value: ProjectContextType = {
		project,
		isAnalyzing,
		isWaiting,
		jobs,
		analyzeJob,
		files,
		analyses,
		isUpdating,
		setProject,
		setJobs,
		setFiles,
		setAnalyses,
		loading,
		refreshProject,
		refreshJobs: fetchJobs,
		refreshFiles: fetchFiles,
		refreshAnalyses: fetchAnalyses,
		updateProject,
		waitForAnalysis,
		completedResult,
	};

	return (
		<ProjectContext.Provider value={value}>{children}</ProjectContext.Provider>
	);
}

export const useProject = () => {
	const context = useContext(ProjectContext);
	if (!context) {
		return fallbackProjectContext;
	}
	return context;
};
