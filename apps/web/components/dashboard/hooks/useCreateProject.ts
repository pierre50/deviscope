"use client";

import type {
	CreateProjectBody,
	Message,
	ProjectAnswers,
	ProjectListItem,
	StepId,
} from "@deviscope/shared";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { useProjects } from "@/context/ProjectsContext";
import { apiClient } from "@/lib/api-client";

interface CreateProjectPayload {
	name?: string;
	stepId?: StepId;
	answers?: ProjectAnswers;
	path?: StepId[];
	messages?: Message[];
}

export const useCreateProject = () => {
	const router = useRouter();
	const { setProjects } = useProjects();

	const [isCreating, setIsCreating] = useState(false);

	const createProject = async (data?: CreateProjectPayload) => {
		setIsCreating(true);
		try {
			const payload: CreateProjectBody = {
				name: data?.name,
				chatState: {
					currentStep: data?.stepId || "START",
					answers: data?.answers,
					path: data?.path,
					messages: data?.messages,
				},
			};
			const response = await apiClient.post("/projects", payload);

			const newProject = response.data;

			const projectItem: ProjectListItem = {
				id: newProject.id,
				name: newProject.name,
				status: newProject.status,
				createdAt: newProject.createdAt,
			};

			localStorage.removeItem("temp_deviscope_project");

			toast.success("Projet sauvegardé !");

			setProjects((prev) => [projectItem, ...prev]);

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
