import type { Message } from "@deviscope/shared";
import type { FastifyInstance } from "fastify";
import { MailService } from "../mail.service";
import { ProjectService } from "../project";
import { getQueue } from "./jobQueue";

export async function setupAnalyzeWorker(fastify: FastifyInstance) {
	const analyzeQueue = getQueue();
	const mailService = new MailService(fastify);

	analyzeQueue.process(async (job) => {
		const {
			projectId,
			userId,
			activeGroupId,
			currentStep,
			type,
			autoComparison,
		} = job.data;

		const updateProgress = async (
			progress: number,
			status: string = "processing",
			payload?: {
				result?: any;
				error?: any;
				message?: Message;
			},
		) => {
			if (job.progress() >= 100) {
				fastify.log.warn(`Job ${job.id} already completed, skipping update`);
				return;
			}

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
				if (payload?.message) {
					await fastify.supabase
						.from("project_messages")
						.update({ job_id: job.id })
						.eq("id", payload.message.id);
				}

				const { error: dbError } = await fastify.supabase
					.from("project_jobs")
					.update(updateData)
					.eq("job_id", job.id);

				if (dbError) {
					fastify.log.error(`${dbError} DB update failed for job ${job.id}:`);
				}

				await job.update({ ...job.data });

				if (safeProgress < 100) {
					await job.progress(safeProgress);
				}
			} catch (err) {
				fastify.log.error(`${err} Progress update failed for job ${job.id}:`);
			}
		};

		const updateProjectStep = async (step: string) => {
			try {
				const { error } = await fastify.supabase
					.from("projects")
					.update({ current_step: step })
					.eq("id", projectId);

				if (error) {
					fastify.log.error(
						`Failed to update project step to ${step}: ${error}`,
					);
				}
			} catch (err) {
				fastify.log.error(`Error updating project step: ${err}`);
			}
		};

		try {
			const projectService = new ProjectService(fastify);

			const result = await projectService.analysis.analyze(projectId, userId, {
				activeGroupId,
				currentStep,
				type,
				autoComparison,
				onProgress: (status: string, message?: Message) =>
					updateProgress(50, status, { message }),
			});

			const userError =
				typeof result === "string"
					? JSON.parse(result)?.userError
					: result?.userError;

			const nextStepId = userError
				? type === "simulation"
					? "INFO_COLLECT"
					: "QUOTE_COLLECT"
				: "ANALYZE_DONE";

			await updateProjectStep(nextStepId);
			await updateProgress(100, "COMPLETED", {
				result: {
					...(typeof result === "string" ? JSON.parse(result) : result),
					nextStepId,
				},
			});

			return result;
		} catch (error: any) {
			await updateProgress(100, "ERROR", { error: error.message });
			fastify.log.error(`Job ${job.id} failed:`, error);
			await updateProjectStep("ANALYZE_ERROR");
			throw error;
		}
	});

	analyzeQueue.on("completed", async (job) => {
		fastify.log.info(`✅ Job ${job.id} completed`);

		const { userId, projectId } = job.data;

		const result = job.returnvalue;
		const userError =
			typeof result === "string"
				? JSON.parse(result)?.userError
				: result?.userError;

		if (!userError) {
			try {
				const [profileResult, projectResult, authResult] = await Promise.all([
					fastify.supabase
						.from("profiles")
						.select("first_name")
						.eq("id", userId)
						.single(),
					fastify.supabase
						.from("projects")
						.select("name")
						.eq("id", projectId)
						.single(),
					fastify.supabase.auth.admin.getUserById(userId),
				]);

				const email = authResult.data?.user?.email;
				const firstName = profileResult.data?.first_name || "vous";
				const projectName = projectResult.data?.name || "votre projet";

				if (email) {
					mailService
						.sendAnalysisReadyEmail({
							email,
							firstName,
							projectName,
							projectId,
						})
						.catch((err: any) => {
							fastify.log.warn(`Failed to send analysis ready email: ${err}`);
						});
				}
			} catch (err) {
				fastify.log.warn(`Could not send analysis ready email: ${err}`);
			}
		}

		await job.remove();

		setTimeout(
			async () => {
				await fastify.supabase
					.from("project_jobs")
					.delete()
					.eq("job_id", job.id);
			},
			5 * 60 * 1000,
		);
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
