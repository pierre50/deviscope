"use client";

import type {
	ChatState,
	CreateProjectBody,
	ProjectListItem,
} from "@deviscope/shared";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { useProjects } from "@/context/ProjectsContext";
import { useUser } from "@/context/UserContext";
import { apiClient } from "@/lib/api-client";

interface CreateProjectPayload {
	name?: string;
	chatState?: ChatState;
}

export const useCreateProject = () => {
	const router = useRouter();
	const { profile } = useUser();
	const { setProjects } = useProjects();

	const [isCreating, setIsCreating] = useState(false);

	const createProject = async (payload?: CreateProjectPayload) => {
		setIsCreating(true);
		try {
			const finalPayload: CreateProjectBody = {
				name: payload?.name,
				chatState: {
					...payload?.chatState,
					currentStep: payload?.chatState?.currentStep || "START",
				},
			};
			const response = await apiClient.post("/projects", finalPayload);

			const newProject = response.data;

			const projectItem: ProjectListItem = {
				id: newProject.id,
				name: newProject.name,
				status: newProject.status,
				createdAt: newProject.createdAt,
			};

			toast.success("Projet sauvegardé !");

			if (profile) {
				setProjects((prev) => [projectItem, ...prev]);
				router.push(`/projects/${newProject.id}`);
			}

			return newProject;
		} catch (error) {
			console.error("Erreur création projet:", error);
			toast.error("Impossible de créer le projet.");
			throw error;
		} finally {
			setIsCreating(false);
		}
	};

	return { createProject, isCreating };
};
