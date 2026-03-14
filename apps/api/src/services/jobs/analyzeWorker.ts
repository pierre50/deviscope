import type {
	ExtractedContent,
	Message,
	ProjectAnalysisType,
	StepId,
} from "@deviscope/shared";
import type { FastifyInstance } from "fastify";
import { MailService } from "../mail.service";
import { ProjectService } from "../project";
import { enqueueComparison, getQueue } from "./jobQueue";

export async function setupAnalyzeWorker(fastify: FastifyInstance) {
	const analyzeQueue = getQueue();
	const mailService = new MailService(fastify);

	analyzeQueue.process(async (job) => {
		const {
			projectId,
			userId,
			type,
			autoComparison,
			// Données résolues en amont
			files,
			history,
			zipCode,
			// Présent uniquement si on vient du chat
			chatContext,
			// Présent uniquement pour le flow bulk — analyse pré-créée à mettre à jour
			analysisId,
		} = job.data as {
			projectId: string;
			userId: string;
			type: ProjectAnalysisType;
			autoComparison: boolean;
			files: ExtractedContent[];
			history: string;
			zipCode?: string;
			chatContext?: { activeGroupId: string; currentStep: StepId };
			analysisId?: string;
		};

		const updateProgress = async (
			progress: number,
			status: string = "processing",
			payload?: {
				result?: unknown;
				error?: string;
				message?: Message;
			},
		) => {
			if (job.progress() >= 100) {
				fastify.log.warn(`Job ${job.id} already completed, skipping update`);
				return;
			}

			const safeProgress = Math.max(0, Math.min(progress, 100));
			const updateData: {
				progress: number;
				status: string;
				result?: unknown;
				error?: string | null;
			} = { progress: safeProgress, status };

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

		// updateProjectStep uniquement si on vient du chat
		const updateProjectStep = async (step: string) => {
			if (!chatContext) return;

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

			// Mark bulk analysis as "processing" so the frontend shows it as in-progress
			if (analysisId) {
				await fastify.supabase
					.from("project_analyses")
					.update({ status: "processing" })
					.eq("id", analysisId);
			}

			if (type === "comparison") {
				const result = await projectService.analysis.runComparison(
					projectId,
					userId,
					{
						zipCode,
						onProgress: (status: string) => updateProgress(50, status),
					},
				);
				await updateProgress(100, "COMPLETED", { result });
				return result;
			}

			const result = await projectService.analysis.analyze(projectId, userId, {
				type,
				autoComparison,
				files,
				history,
				zipCode,
				chatContext,
				analysisId,
				onProgress: (status: string, message?: Message) =>
					updateProgress(50, status, { message }),
			});

			const userError =
				typeof result === "string"
					? JSON.parse(result)?.userError
					: result?.userError;

			// nextStepId uniquement pertinent si on vient du chat
			const nextStepId = chatContext
				? userError
					? "INFO_COLLECT"
					: "ANALYZE_DONE"
				: null;

			if (nextStepId) await updateProjectStep(nextStepId);

			await updateProgress(100, "COMPLETED", {
				result: {
					...(typeof result === "string" ? JSON.parse(result) : result),
					nextStepId,
				},
			});

			return result;
		} catch (error: unknown) {
			await updateProgress(100, "ERROR", {
				error: error instanceof Error ? error.message : String(error),
			});
			fastify.log.error({ err: error }, `Job ${job.id} failed`);
			// En cas d'erreur sur un job bulk, on ne touche pas au currentStep
			if (chatContext) await updateProjectStep("ANALYZE_ERROR");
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
						.catch((err: unknown) => {
							fastify.log.warn(`Failed to send analysis ready email: ${err}`);
						});
				}
			} catch (err) {
				fastify.log.warn(`Could not send analysis ready email: ${err}`);
			}
		}

		// Trigger a separate comparison job if needed
		if (
			job.data.type === "quote_analysis" &&
			job.data.autoComparison &&
			!userError
		) {
			try {
				const { data: doneQuotes } = await fastify.supabase
					.from("project_analyses")
					.select("id")
					.eq("project_id", projectId)
					.eq("type", "quote_analysis")
					.eq("status", "done");

				if (doneQuotes && doneQuotes.length >= 2) {
					const { data: runningComparisons } = await fastify.supabase
						.from("project_jobs")
						.select("id")
						.eq("project_id", projectId)
						.eq("type", "comparison")
						.not("status", "in", '("COMPLETED","ERROR")');

					if (!runningComparisons?.length) {
						const compJobId = await enqueueComparison({
							projectId,
							userId,
							zipCode: job.data.zipCode,
						});

						await fastify.supabase.from("project_jobs").insert({
							project_id: projectId,
							type: "comparison",
							status: "START",
							progress: 0,
							job_id: compJobId,
						});

						fastify.log.info(
							`🔀 Comparison job ${compJobId} enqueued for project ${projectId}`,
						);
					}
				}
			} catch (err) {
				fastify.log.warn(
					{ err },
					"Failed to enqueue comparison job (non-blocking)",
				);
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
