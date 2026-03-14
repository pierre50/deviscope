"use client";

import type { CreateProjectBody } from "@deviscope/shared";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { useProjects } from "@/context/ProjectsContext";
import { useUser } from "@/context/UserContext";
import { apiClient } from "@/lib/api-client";

export const useCreateProject = () => {
	const router = useRouter();
	const { profile } = useUser();
	const { setProjects } = useProjects();

	const [isCreating, setIsCreating] = useState(false);

	const createProject = async (
		payload?: CreateProjectBody | FormData,
		options?: { redirectSuffix?: string },
	) => {
		setIsCreating(true);
		try {
			const data =
				payload instanceof FormData
					? payload
					: {
							...payload,
							currentStep: payload?.currentStep || "START",
						};

			const response = await apiClient.post(
				"/projects",
				data,
				payload instanceof FormData,
			);

			const newProject = response.data;

			if (profile) {
				setProjects((prev) => [
					{
						id: newProject.id,
						name: newProject.name,
						status: newProject.status,
						createdAt: newProject.createdAt,
						currentStep: newProject.currentStep,
					},
					...prev,
				]);
				router.push(
					`/projects/${newProject.id}${options?.redirectSuffix ?? ""}`,
				);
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
