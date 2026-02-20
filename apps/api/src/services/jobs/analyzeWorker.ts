import type { ProjectAnalysis } from "@deviscope/shared";
import type { FastifyInstance } from "fastify";
import { ProjectService } from "../project.service";
import { getQueue } from "./jobQueue";

export async function setupAnalyzeWorker(fastify: FastifyInstance) {
	const analyzeQueue = getQueue();

	analyzeQueue.process(async (job) => {
		const { projectId, userId, chatState, type, category } = job.data;

		const updateProgress = async (
			progress: number,
			status: string = "processing",
			payload?: {
				result?: {
					analysis: ProjectAnalysis;
					autoComparison: ProjectAnalysis | null;
				};
				error?: any;
			},
		) => {
			// ✅ Éviter les updates après completion
			if (job.progress() >= 100) {
				fastify.log.warn(`Job ${job.id} already completed, skipping update`);
				return;
			}

			// ✅ Clamp progress entre 0 et 100
			const safeProgress = Math.max(0, Math.min(progress, 100));

			const updateData: any = { progress: safeProgress, status };
			if (payload?.result) {
				updateData.result = payload.result;
				updateData.error = null;
			}

			if (payload?.error) {
				updateData.error = payload.error;
				updateData.result = null;
			}

			try {
				// ✅ Update DB avec error handling
				const { error: dbError } = await fastify.supabase
					.from("project_jobs")
					.update(updateData)
					.eq("job_id", job.id);

				if (dbError) {
					fastify.log.error(`${dbError} DB update failed for job ${job.id}:`);
				}

				// ✅ Update Bull job
				await job.update({
					...job.data,
					currentStep: status,
				});

				// ✅ Update progress (sauf si déjà 100)
				if (safeProgress < 100) {
					await job.progress(safeProgress);
				}
			} catch (err) {
				fastify.log.error(`${err} Progress update failed for job ${job.id}:`);
			}
		};

		try {
			const projectService = new ProjectService(fastify);

			let result: any;

			result = await projectService.analyze(projectId, userId, {
				chatState,
				type,
				category,
				onProgress: (status: string) => updateProgress(50, status),
			});

			await updateProgress(100, "COMPLETED", { result });
			return result;
		} catch (error: any) {
			await updateProgress(100, "ERROR", { error: error.message });
			fastify.log.error(`Job ${job.id} failed:`, error);
			throw error;
		}
	});

	analyzeQueue.on("completed", (job) => {
		fastify.log.info(`✅ Job ${job.id} completed`);
	});

	analyzeQueue.on("failed", (job, err) => {
		fastify.log.error({ err }, `❌ Job ${job.id} failed`);
		if (
			err.message?.startsWith("USER_ERROR:") ||
			err.message?.startsWith("INSUFFICIENT_INPUT:")
		) {
			job.discard();
		}
	});

	fastify.log.info("Analyze worker started");
}
