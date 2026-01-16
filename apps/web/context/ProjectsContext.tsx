"use client";

import {
	createContext,
	type ReactNode,
	useCallback,
	useContext,
	useState,
} from "react";
import { apiClient } from "@/lib/api-client";
import type { Project } from "@/types/project";

interface ProjectsContextType {
	projects: Project[];
	loading: boolean;
	refreshProjects: () => Promise<void>;
}

const ProjectsContext = createContext<ProjectsContextType | undefined>(
	undefined,
);

export function ProjectsProvider({ children }: { children: ReactNode }) {
	const [projects, setProjects] = useState<Project[]>([]);
	const [loading, setLoading] = useState(false);

	const refreshProjects = useCallback(async () => {
		setLoading(true);
		try {
			const res = await apiClient.get("/projects");
			setProjects(res.data || []);
		} catch (err) {
			console.error("Erreur lors du fetch des projets", err);
		} finally {
			setLoading(false);
		}
	}, []);

	return (
		<ProjectsContext.Provider value={{ projects, loading, refreshProjects }}>
			{children}
		</ProjectsContext.Provider>
	);
}

export function useProjects() {
	const context = useContext(ProjectsContext);
	if (!context) {
		return { projects: [], loading: false, refreshProjects: () => {} };
	}
	return context;
}
