import type { AnalyseProjectBody } from "@deviscope/shared";
import type { FastifyInstance } from "fastify";
import {
	guardAnalysisLimit,
	guardAuthenticated,
	guardProjectOwnership,
} from "@/routes/guards/project.guards";
import { getJobStatus } from "@/services/jobs/jobQueue";
import { ProfileService } from "@/services/profile.service";
import { ProjectService } from "@/services/project";
import { getErrorMessage } from "@/utils/utils";

export async function projectJobsRoutes(fastify: FastifyInstance) {
	const projectService = new ProjectService(fastify);
	const profileService = new ProfileService(fastify);

	/**
	 * POST /:id/analyze - Lancer une analyse depuis le chat
	 * Résout messages + fichiers en amont avant d'enqueuer.
	 */
	fastify.post<{ Params: { id: string }; Body: AnalyseProjectBody }>(
		"/:id/analyze",
		async (request, reply) => {
			const projectId = request.params.id;

			try {
				const { userId } = guardAuthenticated(request, reply);
				await guardProjectOwnership(request, reply, projectService, projectId);
				await guardAnalysisLimit(request, reply, profileService);

				const { type, autoComparison, chatContext } = request.body;

				// Résolution des messages/fichiers en amont — avant d'enqueuer
				const { files, history } =
					await projectService.analysis.resolveFromMessages(
						projectId,
						chatContext?.activeGroupId ?? "",
					);

				const result = await projectService.jobs.analyzeViaQueue(
					projectId,
					userId,
					{
						type,
						autoComparison,
						chatContext,
						files,
						history,
					},
				);

				return reply.status(202).send({ data: result });
			} catch (error: unknown) {
				return reply.status(500).send({ error: getErrorMessage(error) });
			}
		},
	);

	/**
	 * GET /:id/analyze/:jobId - Statut d'une analyse
	 */
	fastify.get<{ Params: { id: string; jobId: string } }>(
		"/:id/analyze/:jobId",
		async (request, reply) => {
			const { id: projectId, jobId } = request.params;
			try {
				await guardProjectOwnership(request, reply, projectService, projectId);
				const jobStatus = await getJobStatus(jobId);
				return reply.status(200).send({ data: jobStatus });
			} catch (error: unknown) {
				return reply.status(500).send({ error: getErrorMessage(error) });
			}
		},
	);

	/**
	 * GET /:id/jobs - Lister les jobs actifs
	 */
	fastify.get<{ Params: { id: string } }>(
		"/:id/jobs",
		async (request, reply) => {
			try {
				const { userId } = guardAuthenticated(request, reply);
				const jobs = await projectService.jobs.getActiveJobs(
					request.params.id,
					userId,
				);
				return reply.status(200).send({ data: jobs });
			} catch (error: unknown) {
				return reply.status(500).send({ error: getErrorMessage(error) });
			}
		},
	);
}
