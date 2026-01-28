"use client";

import type { ProjectAnalysis } from "@deviscope/shared";
import { useCallback, useState } from "react";
import { apiClient } from "@/lib/api-client";

export const useProjectAnalysis = (projectId: string) => {
	const [analyses, setAnalyses] = useState<ProjectAnalysis[]>([]);

	const fetchAnalyses = useCallback(async () => {
		try {
			const res = await apiClient.get(`/projects/${projectId}/analysis`);
			setAnalyses(res.data || []);
		} catch (error) {
			console.error("Erreur chargement analyses:", error);
		}
	}, [projectId]);

	return { analyses, setAnalyses, fetchAnalyses };
};
