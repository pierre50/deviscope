"use client";

import type { ProjectFile } from "@deviscope/shared";
import { useCallback, useState } from "react";
import { apiClient } from "@/lib/api-client";

export const useProjectFiles = (projectId: string) => {
	const [files, setFiles] = useState<ProjectFile[]>([]);

	const fetchFiles = useCallback(async () => {
		try {
			const res = await apiClient.get(`/projects/${projectId}/files`);
			setFiles(res.data || []);
		} catch (error) {
			console.error("Erreur chargement files:", error);
		}
	}, [projectId]);

	return { files, setFiles, fetchFiles };
};
