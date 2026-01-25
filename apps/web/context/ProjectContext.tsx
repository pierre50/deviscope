"use client";

import type {
	Project,
	ProjectAnalysis,
	ProjectFile,
	ProjectJob,
} from "@deviscope/shared";
import type React from "react";
import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useState,
} from "react";
import { apiClient } from "@/lib/api-client";

type ProjectContextType = {
	project: Project | null;
	jobs: ProjectJob[];
	files: ProjectFile[];
	analyses: ProjectAnalysis[];
	setProject: React.Dispatch<React.SetStateAction<Project | null>>;
	setJobs: React.Dispatch<React.SetStateAction<ProjectJob[]>>;
	setFiles: React.Dispatch<React.SetStateAction<ProjectFile[]>>;
	setAnalyses: React.Dispatch<React.SetStateAction<ProjectAnalysis[]>>;
	loading: boolean;
	refreshProject: () => Promise<void>;
	refreshJobs: () => Promise<void>;
	refreshFiles: () => Promise<void>;
	refreshAnalyses: () => Promise<void>;
};

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

const fallbackProjectContext: ProjectContextType = {
	project: null,
	jobs: [],
	files: [],
	analyses: [],
	setProject: () => {},
	setJobs: () => {},
	setFiles: () => {},
	setAnalyses: () => {},
	loading: false,
	refreshProject: async () => {},
	refreshJobs: async () => {},
	refreshFiles: async () => {},
	refreshAnalyses: async () => {},
};

export function ProjectProvider({
	children,
	projectId,
}: {
	children: React.ReactNode;
	projectId: string;
}) {
	const [project, setProject] = useState<Project | null>(null);
	const [jobs, setJobs] = useState<ProjectJob[]>([]);
	const [files, setFiles] = useState<ProjectFile[]>([]);
	const [analyses, setAnalyses] = useState<ProjectAnalysis[]>([]);
	const [loading, setLoading] = useState(true);

	const fetchJobs = useCallback(async () => {
		try {
			const res = await apiClient.get(`/projects/${projectId}/jobs`);
			setJobs(res.data || []);
		} catch (error) {
			console.error("Erreur chargement jobs:", error);
		}
	}, [projectId]);

	const fetchFiles = useCallback(async () => {
		try {
			const res = await apiClient.get(`/projects/${projectId}/files`);
			setFiles(res.data || []);
		} catch (error) {
			console.error("Erreur chargement files:", error);
		}
	}, [projectId]);

	const fetchAnalyses = useCallback(async () => {
		try {
			const res = await apiClient.get(`/projects/${projectId}/analysis`);
			setAnalyses(res.data || []);
		} catch (error) {
			console.error("Erreur chargement analyses:", error);
		}
	}, [projectId]);

	const fetchProject = async () => {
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
	};

	useEffect(() => {
		if (projectId) {
			fetchProject();
		}
	}, [projectId]);

	return (
		<ProjectContext.Provider
			value={{
				project,
				jobs,
				files,
				analyses,
				setProject,
				setJobs,
				setFiles,
				setAnalyses,
				loading,
				refreshProject: fetchProject,
				refreshJobs: fetchJobs,
				refreshFiles: fetchFiles,
				refreshAnalyses: fetchAnalyses,
			}}
		>
			{children}
		</ProjectContext.Provider>
	);
}

export const useProject = () => {
	const context = useContext(ProjectContext);
	if (!context) {
		return fallbackProjectContext;
	}
	return context;
};
