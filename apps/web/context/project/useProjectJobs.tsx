"use client";

import type {
	ProjectAnalysis,
	ProjectJob,
	ProjectJobResult,
} from "@deviscope/shared";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { apiClient } from "@/lib/api-client";
import { useUser } from "../UserContext";
import { useJobsProgress } from "./hooks/useJobsProgress";

export const useProjectJobs = (
	setAnalyses: React.Dispatch<React.SetStateAction<ProjectAnalysis[]>>,
	projectId?: string | null,
) => {
	const { profile } = useUser();

	const [jobs, setJobs] = useState<ProjectJob[]>([]);
	const [completedResult, setCompletedResult] =
		useState<ProjectJobResult | null>(null);
	const [isWaiting, setIsWaiting] = useState(false);

	// Job du chat (simulation/quote_analysis via chat) — exclut les jobs comparison et bulk
	const simulationJob = useMemo(
		() => jobs.find((j) => !j.analysisId && j.type !== "comparison") ?? null,
		[jobs],
	);
	const isSimulating = useMemo(
		() =>
			jobs.some(
				(j) =>
					!j.analysisId &&
					j.type !== "comparison" &&
					j.status !== "COMPLETED" &&
					j.status !== "ERROR",
			),
		[jobs],
	);
	const isComparisonRunning = useMemo(
		() =>
			jobs.some(
				(j) =>
					j.type === "comparison" &&
					j.status !== "COMPLETED" &&
					j.status !== "ERROR",
			),
		[jobs],
	);

	// Garde une trace des jobs déjà traités pour gérer N jobs simultanés (bulk)
	const processedJobIds = useRef(new Set<string>());

	useJobsProgress({ jobs, setJobs, projectId });

	const fetchJobs = useCallback(async () => {
		if (!projectId || !profile) return;
		try {
			const res = await apiClient.get(`/projects/${projectId}/jobs`);
			setJobs(res.data || []);
			if (!res.data?.length) {
				setCompletedResult(null);
			}
		} catch (error) {
			console.error("Erreur chargement jobs:", error);
		}
	}, [projectId, profile]);

	const resetJobs = useCallback(async () => {
		if (simulationJob?.id && simulationJob.status === "ERROR") {
			setJobs([]);
			setIsWaiting(false);
		}
	}, [simulationJob]);

	const updateAnalysesFromJob = useCallback(
		(parsed: ProjectJobResult) => {
			const analysis = parsed.analysis;
			// autoComparison est un ProjectAnalysis à l'exécution malgré le type ComparisonContext
			const autoComparison = parsed.autoComparison as unknown as
				| ProjectAnalysis
				| undefined;
			setAnalyses((prev) => {
				let next = prev;
				if (analysis) {
					const exists = prev.some((a) => a.id === analysis.id);
					next = exists
						? prev.map((a) => (a.id === analysis.id ? analysis : a))
						: [analysis, ...prev];
				}
				if (autoComparison) {
					const exists = next.some((a) => a.id === autoComparison.id);
					next = exists
						? next.map((a) => (a.id === autoComparison.id ? autoComparison : a))
						: [autoComparison, ...next];
				}
				return next;
			});
		},
		[setAnalyses],
	);

	// Job chat (simulation) terminé → met à jour les analyses ET déclenche la suite du chat
	const handleChatJobComplete = useCallback(
		async (job: ProjectJob) => {
			if (!projectId) return;
			try {
				const parsed =
					typeof job.result === "string"
						? JSON.parse(job.result)
						: job.result || {};

				updateAnalysesFromJob(parsed);

				const { analysis, autoComparison, updatedName, userError, nextStepId } =
					parsed;

				setCompletedResult({
					analysis,
					autoComparison,
					userError,
					updatedName,
					nextStepId,
				});
			} catch (err) {
				console.error("Error finalizing chat job:", err);
				toast.error("Erreur lors de la finalisation");
			} finally {
				setIsWaiting(false);
			}
		},
		[projectId, updateAnalysesFromJob],
	);

	// Job bulk (devis) terminé → met à jour les analyses seulement, sans toucher au chat
	const handleBulkJobComplete = useCallback(
		async (job: ProjectJob) => {
			try {
				const parsed =
					typeof job.result === "string"
						? JSON.parse(job.result)
						: job.result || {};

				updateAnalysesFromJob(parsed);
			} catch (err) {
				console.error("Error finalizing bulk job:", err);
			} finally {
				setIsWaiting(false);
				// Rafraîchit les jobs après un court délai pour récupérer
				// le job de comparaison créé par le worker dans l'event "completed"
				setTimeout(() => fetchJobs(), 1500);
			}
		},
		[updateAnalysesFromJob, fetchJobs],
	);

	// Réinitialise la liste des jobs traités quand on change de projet
	// biome-ignore lint/correctness/useExhaustiveDependencies: projectId sert de trigger pour clear le ref
	useEffect(() => {
		processedJobIds.current.clear();
	}, [projectId]);

	// Surveille TOUS les jobs — bulk et chat traités séparément
	useEffect(() => {
		for (const job of jobs) {
			if (processedJobIds.current.has(job.jobId)) continue;
			if (job.status === "COMPLETED") {
				processedJobIds.current.add(job.jobId);
				if (job.type === "comparison" || job.analysisId) {
					handleBulkJobComplete(job);
				} else {
					handleChatJobComplete(job);
				}
			} else if (job.status === "ERROR") {
				processedJobIds.current.add(job.jobId);
				if (job.analysisId) {
					setAnalyses((prev) =>
						prev.map((a) =>
							a.id === job.analysisId ? { ...a, status: "error" } : a,
						),
					);
				} else {
					// Seuls les jobs chat font avancer le flow d'erreur
					setCompletedResult({ nextStepId: "ANALYZE_ERROR" });
				}
			} else if (job.analysisId) {
				// Job bulk en cours → refléter le statut "processing" côté front
				setAnalyses((prev) =>
					prev.map((a) =>
						a.id === job.analysisId && a.status === "pending"
							? { ...a, status: "processing" }
							: a,
					),
				);
			}
		}
	}, [jobs, handleChatJobComplete, handleBulkJobComplete, setAnalyses]);

	return {
		jobs,
		setJobs,
		simulationJob,
		isSimulating,
		isComparisonRunning,
		isWaiting,
		fetchJobs,
		resetJobs,
		completedResult,
		setCompletedResult,
	};
};
