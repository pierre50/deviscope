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
	useMemo, // ✅ Ajouté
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
	canCreateProject: boolean;
}

export const fallbackProjectsContext: ProjectsContextType = {
	projects: [],
	activeProjects: [],
	archivedProjects: [],
	setProjects: () => {},
	loading: false,
	refreshProjects: async () => {},
	canCreateProject: false,
};

const ProjectsContext = createContext<ProjectsContextType | undefined>(
	undefined,
);

export function ProjectsProvider({ children }: { children: ReactNode }) {
	const [projects, setProjects] = useState<ProjectListItem[]>([]);
	const [loading, setLoading] = useState(false);
	const { profile, plan } = useUser();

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

	const canCreateProject = useMemo(() => {
		if (!profile) {
			return true;
		}
		if (plan.limits.maxProjects === -1) {
			return true;
		}
		return projects.length < plan.limits.maxProjects;
	}, [projects, plan, profile]);

	// biome-ignore lint/correctness/useExhaustiveDependencies: scroll needs to trigger whenever messages array updates
	useEffect(() => {
		refreshProjects();
	}, [profile?.id]);

	return (
		<ProjectsContext.Provider
			value={{
				projects,
				canCreateProject,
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
