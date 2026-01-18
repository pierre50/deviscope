"use client";

import type { ProjectListItem, UpdateProjectBody } from "@deviscope/shared";
import { useCallback, useState } from "react";
import { toast } from "sonner";
import { useProject } from "@/context/ProjectContext";
import { useProjects } from "@/context/ProjectsContext";
import { apiClient } from "@/lib/api-client";

export const useUpdateProject = (projectId?: string) => {
	const { setProject } = useProject();
	const { setProjects } = useProjects();
	const [isUpdating, setIsUpdating] = useState(false);

	const updateProject = useCallback(
		async (payload: UpdateProjectBody) => {
			if (!projectId) return;

			setIsUpdating(true);
			try {
				const response = await apiClient.patch(
					`/projects/${projectId}`,
					payload,
				);
				const updatedProject = response.data;

				setProject(updatedProject);

				const projectItem: ProjectListItem = {
					id: updatedProject.id,
					name: updatedProject.name,
					status: updatedProject.status,
					createdAt: updatedProject.createdAt,
				};

				setProjects((prev) =>
					prev.map((p) => (p.id === projectId ? projectItem : p)),
				);

				return updatedProject;
			} catch (err) {
				console.error("Erreur update project:", err);
				toast.error("Impossible de sauvegarder les modifications.");
				throw err;
			} finally {
				setIsUpdating(false);
			}
		},
		[projectId, setProject, setProjects],
	);

	return {
		updateProject,
		isUpdating,
	};
};
