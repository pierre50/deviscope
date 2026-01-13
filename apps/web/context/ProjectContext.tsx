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

interface ProjectContextType {
	projects: Project[];
	loading: boolean;
	refreshProjects: () => Promise<void>;
}

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

export function ProjectProvider({ children }: { children: ReactNode }) {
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
		<ProjectContext.Provider value={{ projects, loading, refreshProjects }}>
			{children}
		</ProjectContext.Provider>
	);
}

export function useProjects() {
	const context = useContext(ProjectContext);
	if (!context) {
		throw new Error(
			"useProjects doit être utilisé à l'intérieur de ProjectProvider",
		);
	}
	return context;
}
