"use client";

import type { ProjectListItem } from "@deviscope/shared";
import {
	createContext,
	type Dispatch,
	type ReactNode,
	type SetStateAction,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useState,
} from "react";
import { apiClient } from "@/lib/api-client";
import { useUser } from "./UserContext";

interface ProjectsContextType {
	projects: ProjectListItem[];
	activeProjects: ProjectListItem[];
	archivedProjects: ProjectListItem[];
	setProjects: Dispatch<SetStateAction<ProjectListItem[]>>;
	loading: boolean;
	refreshProjects: () => Promise<void>;
}

export const fallbackProjectsContext: ProjectsContextType = {
	projects: [],
	activeProjects: [],
	archivedProjects: [],
	setProjects: () => {},
	loading: false,
	refreshProjects: async () => {},
};

const ProjectsContext = createContext<ProjectsContextType | undefined>(
	undefined,
);

export function ProjectsProvider({ children }: { children: ReactNode }) {
	const [projects, setProjects] = useState<ProjectListItem[]>([]);
	const [loading, setLoading] = useState(false);
	const { profile } = useUser();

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

	const activeProjects = useMemo(
		() => projects.filter((project) => project.status !== "archived"),
		[projects],
	);

	const archivedProjects = useMemo(
		() => projects.filter((project) => project.status === "archived"),
		[projects],
	);

	// biome-ignore lint/correctness/useExhaustiveDependencies: scroll needs to trigger whenever messages array updates
	useEffect(() => {
		refreshProjects();
	}, [profile?.id]);

	return (
		<ProjectsContext.Provider
			value={{
				projects,
				activeProjects,
				archivedProjects,
				setProjects,
				loading,
				refreshProjects,
			}}
		>
			{children}
		</ProjectsContext.Provider>
	);
}

export function useProjects() {
	const context = useContext(ProjectsContext);
	if (!context) {
		return fallbackProjectsContext;
	}
	return context;
}
