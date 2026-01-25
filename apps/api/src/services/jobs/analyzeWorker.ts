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
			result?: {
				analysis: ProjectAnalysis;
				autoComparison: ProjectAnalysis | null;
			},
		) => {
			const updateData: any = { progress, status };
			if (result) {
				updateData.result = JSON.stringify(result);
			}
			await fastify.supabase
				.from("project_jobs")
				.update(updateData)
				.eq("job_id", job.id);

			await job.progress(progress);
		};

		try {
			await updateProgress(10);

			const projectService = new ProjectService(fastify);

			const result = await projectService.analyze(projectId, userId, {
				chatState,
				type,
				category,
				onProgress: updateProgress,
			});

			await updateProgress(100, "completed", result);
			return result;
		} catch (error: any) {
			fastify.log.error(`Job ${job.id} failed:`, error);
			throw error;
		}
	});

	analyzeQueue.on("completed", (job) => {
		fastify.log.info(`✅ Job ${job.id} completed`);
	});

	analyzeQueue.on("failed", (job, err) => {
		fastify.log.error({ err }, `❌ Job ${job.id} failed`);
	});

	fastify.log.info("Analyze worker started");
}
