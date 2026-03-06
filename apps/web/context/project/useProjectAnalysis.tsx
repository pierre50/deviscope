"use client";

import type { ProjectAnalysis } from "@deviscope/shared";
import { useCallback, useState } from "react";
import { apiClient } from "@/lib/api-client";
import { useUser } from "../UserContext";

export const useProjectAnalysis = (projectId?: string | null) => {
	const [analyses, setAnalyses] = useState<ProjectAnalysis[]>([]);
	const { profile } = useUser();

	const fetchAnalyses = useCallback(async () => {
		if (!projectId || !profile) {
			return;
		}
		try {
			const res = await apiClient.get(`/projects/${projectId}/analysis`);
			setAnalyses(res.data || []);
		} catch (error) {
			console.error("Erreur chargement analyses:", error);
		}
	}, [projectId, profile]);

	const submitFeedback = useCallback(
		async (analysisId: string, rating: 0 | 1) => {
			if (!projectId) return;
			try {
				const res = await apiClient.patch(
					`/projects/${projectId}/analysis/${analysisId}/feedback`,
					{ rating },
				);
				setAnalyses((prev) =>
					prev.map((a) => (a.id === analysisId ? res.data : a)),
				);
			} catch (error) {
				console.error("Erreur feedback:", error);
			}
		},
		[projectId],
	);

	return { analyses, setAnalyses, fetchAnalyses, submitFeedback };
};
