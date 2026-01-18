"use client";

import type { ProjectListItem } from "@deviscope/shared";
import {
	createContext,
	type Dispatch,
	type ReactNode,
	type SetStateAction,
	useCallback,
	useContext,
	useState,
} from "react";
import { apiClient } from "@/lib/api-client";

interface ProjectsContextType {
	projects: ProjectListItem[];
	setProjects: Dispatch<SetStateAction<ProjectListItem[]>>;
	loading: boolean;
	refreshProjects: () => Promise<void>;
}

const ProjectsContext = createContext<ProjectsContextType | undefined>(
	undefined,
);

export function ProjectsProvider({ children }: { children: ReactNode }) {
	const [projects, setProjects] = useState<ProjectListItem[]>([]);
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
		<ProjectsContext.Provider
			value={{ projects, setProjects, loading, refreshProjects }}
		>
			{children}
		</ProjectsContext.Provider>
	);
}

export function useProjects() {
	const context = useContext(ProjectsContext);
	if (!context) {
		return {
			projects: [],
			loading: false,
			setProjects: () => {},
			refreshProjects: () => {},
		};
	}
	return context;
}
