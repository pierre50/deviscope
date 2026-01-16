"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { useProjects } from "@/context/ProjectsContext";
import { apiClient } from "@/lib/api-client";
import type { Message, ProjectAnswers } from "@/types/project";
import type { StepId } from "@/types/steps";

interface CreateProjectPayload {
	category: string;
	currentStep: StepId;
	answers: ProjectAnswers;
	path: StepId[];
	messages: Message[];
}

export const useCreateProject = () => {
	const router = useRouter();
	const { refreshProjects } = useProjects();

	const [isCreating, setIsCreating] = useState(false);

	const createProject = async (data: CreateProjectPayload) => {
		setIsCreating(true);
		try {
			const response = await apiClient.post("/projects", {
				category: data.category || "Général",
				chatState: {
					currentStep: data.currentStep,
					answers: data.answers,
					path: data.path,
					messages: data.messages,
				},
			});

			const newProject = response.data.data || response.data;

			localStorage.removeItem("temp_deviscope_project");

			toast.success("Projet sauvegardé !");

			await refreshProjects();

			router.push(`/projects/${newProject.id}`);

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
