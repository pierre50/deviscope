import { useEffect } from "react";
import { useProject } from "@/context/ProjectContext";
import { apiClient } from "@/lib/api-client";

export const useJobsProgress = (projectId?: string) => {
	const { jobs, setJobs } = useProject();
	const activeJobs = jobs.filter((j) => !j.processedAt);

	// biome-ignore lint/correctness/useExhaustiveDependencies: onmounted init step
	useEffect(() => {
		if (!projectId || !activeJobs.length) return;

		let cancelled = false;
		let timeoutId: NodeJS.Timeout;

		const pollAllJobs = async () => {
			try {
				const results = await Promise.all(
					activeJobs.map((job) =>
						apiClient.get(`/projects/${projectId}/analyze/${job.jobId}`),
					),
				);

				if (cancelled) return;

				setJobs((prev) => {
					const updatedJobs = prev.map((job) => {
						const result = results.find((r) => r.data.jobId === job.jobId);
						return result
							? {
									...job,
									progress: result.data.progress ?? job.progress,
									status: result.data.status ?? job.status,
									result: result.data.result,
								}
							: job;
					});

					return updatedJobs;
				});

				const allDone = results.every(
					(r) => r.data.status === "completed" || r.data.status === "failed",
				);

				if (!allDone) {
					timeoutId = setTimeout(pollAllJobs, 1000);
				}
			} catch (err) {
				console.error("Polling failed:", err);
				if (!cancelled) {
					timeoutId = setTimeout(pollAllJobs, 3000);
				}
			}
		};

		pollAllJobs();

		return () => {
			cancelled = true;
			clearTimeout(timeoutId);
		};
	}, [projectId, activeJobs.length]);

	return activeJobs;
};
