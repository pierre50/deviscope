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
import { toast } from "sonner";
import { apiClient } from "@/lib/api-client";
import { useUser } from "./UserContext";

interface ProjectsContextType {
	projects: ProjectListItem[];
	activeProjects: ProjectListItem[];
	archivedProjects: ProjectListItem[];
	setProjects: Dispatch<SetStateAction<ProjectListItem[]>>;
	loading: boolean;
	refreshProjects: () => Promise<void>;
	deleteProject: (projectId: string) => Promise<void>;
	archiveProject: (projectId: string) => Promise<void>;
	restoreProject: (projectId: string) => Promise<void>;
}

export const fallbackProjectsContext: ProjectsContextType = {
	projects: [],
	activeProjects: [],
	archivedProjects: [],
	setProjects: () => {},
	loading: false,
	refreshProjects: async () => {},
	deleteProject: async () => {},
	archiveProject: async () => {},
	restoreProject: async () => {},
};

const ProjectsContext = createContext<ProjectsContextType | undefined>(
	undefined,
);

export function ProjectsProvider({ children }: { children: ReactNode }) {
	const [projects, setProjects] = useState<ProjectListItem[]>([]);
	const [loading, setLoading] = useState(false);
	const { profile } = useUser();

	const deleteProject = useCallback(async (projectId: string) => {
		try {
			await apiClient.delete(`/projects/${projectId}`);
			setProjects((prev) => prev.filter((p) => p.id !== projectId));
			toast.success("Projet supprimé");
		} catch {
			toast.error("Échec de la suppression");
		}
	}, []);

	const archiveProject = useCallback(async (projectId: string) => {
		try {
			await apiClient.patch(`/projects/${projectId}`, { status: "archived" });
			setProjects((prev) =>
				prev.map((p) =>
					p.id === projectId ? { ...p, status: "archived" } : p,
				),
			);
			toast.success("Projet archivé");
		} catch {
			toast.error("Échec de l'archivage");
		}
	}, []);

	const restoreProject = useCallback(async (projectId: string) => {
		try {
			await apiClient.patch(`/projects/${projectId}`, { status: "pending" });
			setProjects((prev) =>
				prev.map((p) => (p.id === projectId ? { ...p, status: "pending" } : p)),
			);
			toast.success("Projet restauré");
		} catch {
			toast.error("Échec de la restauration");
		}
	}, []);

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
				deleteProject,
				archiveProject,
				restoreProject,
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
