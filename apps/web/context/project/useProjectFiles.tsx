"use client";

import type { ProjectFile } from "@deviscope/shared";
import { useCallback, useState } from "react";
import { apiClient } from "@/lib/api-client";
import { useUser } from "../UserContext";

export const useProjectFiles = (projectId?: string | null) => {
	const { profile } = useUser();
	const [files, setFiles] = useState<ProjectFile[]>([]);

	const fetchFiles = useCallback(async () => {
		if (!projectId || !profile) {
			return;
		}
		try {
			const res = await apiClient.get(`/projects/${projectId}/files`);
			setFiles(res.data || []);
		} catch (error) {
			console.error("Erreur chargement files:", error);
		}
	}, [projectId, profile]);

	const deleteFile = useCallback(
		async (fileId: string) => {
			if (!projectId) return;

			try {
				await apiClient.delete(
					`/projects/${projectId}/documents/${fileId}`,
				);
				setFiles((prev) => prev.filter((f) => f.id !== fileId));
				return true;
			} catch (error) {
				console.error("Erreur suppression fichier:", error);
				throw error;
			}
		},
		[projectId],
	);

	return { files, setFiles, fetchFiles, deleteFile };
};
