import { useEffect } from "react";
import { apiClient } from "@/lib/api-client";
import type { ProjectContextType } from "../ProjectContext";

type UseJobsProgressProps = Pick<
	ProjectContextType,
	"jobs" | "setJobs" | "project"
>;

export const useJobsProgress = ({
	jobs,
	setJobs,
	project,
}: UseJobsProgressProps) => {
	// biome-ignore lint/correctness/useExhaustiveDependencies: onmounted init step
	useEffect(() => {
		if (!project?.id || !jobs.length) return;

		let cancelled = false;
		let timeoutId: NodeJS.Timeout;

		const pollAllJobs = async () => {
			try {
				const results = await Promise.all(
					jobs.map((job) =>
						apiClient.get(`/projects/${project?.id}/analyze/${job.jobId}`),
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
	}, [project?.id, jobs.length]);
};
