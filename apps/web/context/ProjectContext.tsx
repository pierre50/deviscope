"use client";

import type { Project, ProjectAnalysis } from "@deviscope/shared";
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
	setAnalyses: React.Dispatch<React.SetStateAction<ProjectAnalysis[]>>;
	setProject: React.Dispatch<React.SetStateAction<Project | null>>;
	analyses: any[]; // On stocke les analyses ici
	loading: boolean;
	refreshProject: () => Promise<void>;
	refreshAnalyses: () => Promise<void>; // Pour rafraîchir sans recharger tout le projet
};

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

const fallbackProjectContext: ProjectContextType = {
	project: null,
	setProject: () => {},
	setAnalyses: () => {},
	analyses: [],
	loading: false,
	refreshProject: async () => {},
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
	const [analyses, setAnalyses] = useState<ProjectAnalysis[]>([]);
	const [loading, setLoading] = useState(true);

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
			const [projectRes] = await Promise.all([
				apiClient.get(`/projects/${projectId}`),
				fetchAnalyses(),
			]);
			setProject(projectRes.data);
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
				setProject,
				setAnalyses,
				analyses,
				loading,
				refreshProject: fetchProject,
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
