"use client";

import type { Project } from "@deviscope/shared";
import type React from "react";
import {
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { toast } from "sonner";
import { apiClient } from "@/lib/api-client";
import { useUser } from "../UserContext";
import {
	fallbackProjectContext,
	ProjectContext,
	type ProjectContextType,
} from "./ProjectContext";
import { useProjectAnalysis } from "./useProjectAnalysis";
import { useProjectFiles } from "./useProjectFiles";
import { useProjectJobs } from "./useProjectJobs";
import { useProjectMessages } from "./useProjectMessages";

export function ProjectProvider({
	children,
	projectId,
	setProjectId,
}: {
	children: React.ReactNode;
	projectId?: string | null;
	setProjectId?: React.Dispatch<React.SetStateAction<string | null>>;
}) {
	const { isPro, profile } = useUser();
	const prevProjectIdRef = useRef<string | null | undefined>(undefined);
	const [project, setProject] = useState<Project | null>(null);
	const [loading, setLoading] = useState(true);
	const [isUpdating, setIsUpdating] = useState(false);
	const [isDeleting, setIsDeleting] = useState(false);

	const { files, setFiles, fetchFiles, deleteFile } =
		useProjectFiles(projectId);
	const { analyses, setAnalyses, fetchAnalyses, submitFeedback } =
		useProjectAnalysis(projectId);
	const {
		jobs,
		setJobs,
		simulationJob,
		isSimulating,
		isComparisonRunning,
		isWaiting,
		fetchJobs,
		completedResult,
		resetJobs,
		setCompletedResult,
	} = useProjectJobs(setAnalyses, projectId);
	const {
		backMessages,
		setBackMessages,
		fetchMessages,
		createMessage,
		updateMessage,
		deleteMessage,
	} = useProjectMessages(projectId);

	const canCreateAnalysis = useMemo(() => {
		if (isPro) return true;
		return (profile?.analysesRemaining ?? 0) > 0;
	}, [isPro, profile?.analysesRemaining]);

	const deleteProject = useCallback(async () => {
		setIsDeleting(true);
		try {
			await apiClient.delete(`/projects/${project?.id}`);
			setProjectId?.(null);
			setProject(null);
			toast.success("Projet supprimé");
		} catch (_) {
			toast.error("Échec de la suppression");
		} finally {
			setIsDeleting(false);
		}
	}, [project?.id, setProjectId]);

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
				fetchMessages(),
			]);
		} catch (error) {
			console.error("Erreur chargement projet:", error);
		} finally {
			setLoading(false);
		}
	}, [projectId, fetchJobs, fetchFiles, fetchAnalyses, fetchMessages]);

	const updateProject = useCallback(
		async (payload: Partial<Project>) => {
			if (!project?.id) return;

			setIsUpdating(true);
			try {
				const response = await apiClient.patch(
					`/projects/${project.id}`,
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
		[project?.id],
	);

	// biome-ignore lint/correctness/useExhaustiveDependencies: scroll needs to trigger whenever messages array updates
	useEffect(() => {
		if (projectId) {
			refreshProject();
		} else if (!projectId) {
			setLoading(false);
		}
		prevProjectIdRef.current = projectId;
	}, [projectId]);

	const value: ProjectContextType = {
		project,
		isSimulating,
		isComparisonRunning,
		isWaiting,
		jobs,
		simulationJob,
		files,
		analyses,
		backMessages,
		isUpdating,
		isDeleting,
		canCreateAnalysis,
		setProject,
		setJobs,
		setFiles,
		setAnalyses,
		setBackMessages,
		setCompletedResult,
		loading,
		refreshProject,
		deleteProject,
		refreshJobs: fetchJobs,
		refreshFiles: fetchFiles,
		refreshAnalyses: fetchAnalyses,
		refreshMessages: fetchMessages,
		updateProject,
		deleteFile,
		completedResult,
		resetJobs,
		createMessage,
		updateMessage,
		deleteMessage,
		submitFeedback,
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
