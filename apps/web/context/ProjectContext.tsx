"use client";

import type { Project } from "@deviscope/shared";
import type React from "react";
import { createContext, useContext, useEffect, useState } from "react";
import { apiClient } from "@/lib/api-client";

type ProjectContextType = {
	project: Project | null;
	setProject: React.Dispatch<React.SetStateAction<Project | null>>;
	loading: boolean;
	refreshProject: () => Promise<void>;
};

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

const fallbackProjectContext: ProjectContextType = {
	project: null,
	setProject: () => {},
	loading: false,
	refreshProject: async () => {},
};

export function ProjectProvider({
	children,
	projectId,
}: {
	children: React.ReactNode;
	projectId: string;
}) {
	const [project, setProject] = useState<Project | null>(null);
	const [loading, setLoading] = useState(true);

	console.log(project);
	const fetchProject = async () => {
		try {
			const res = await apiClient.get(`/projects/${projectId}`);
			setProject(res.data);
		} catch (error) {
			console.error("Erreur chargement projet:", error);
		} finally {
			setLoading(false);
		}
	};

	// biome-ignore lint/correctness/useExhaustiveDependencies: fetch only on projectId change
	useEffect(() => {
		fetchProject();
	}, [projectId]);

	return (
		<ProjectContext.Provider
			value={{ project, setProject, loading, refreshProject: fetchProject }}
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
