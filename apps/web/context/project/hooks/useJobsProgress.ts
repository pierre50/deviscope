import { useEffect } from "react";
import { apiClient } from "@/lib/api-client";
import type { ProjectContextType } from "../ProjectContext";

type UseJobsProgressProps = Pick<ProjectContextType, "jobs" | "setJobs"> & {
	projectId?: string | null;
};

export const useJobsProgress = ({
	jobs,
	setJobs,
	projectId,
}: UseJobsProgressProps) => {
	const jobIds = jobs.map((j) => j.jobId).join(",");

	// biome-ignore lint/correctness/useExhaustiveDependencies: onmounted init step
	useEffect(() => {
		if (!projectId || !jobs.length) return;

		let cancelled = false;
		let timeoutId: NodeJS.Timeout;

		const pollAllJobs = async () => {
			try {
				const results = await Promise.all(
					jobs.map((job) =>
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
									messages: result.data.messages || [],
								}
							: job;
					});

					return updatedJobs;
				});

				const allDone = results.every(
					(result) =>
						result.data.status === "COMPLETED" ||
						result.data.status === "ERROR",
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
	}, [projectId, jobIds]);
};
