import type { FastifyInstance } from "fastify";
import { guardAuthenticated } from "@/routes/guards/project.guards";
import { ProjectService } from "@/services/project";
import { getErrorMessage } from "@/utils/utils";

export async function projectAnalysisRoutes(fastify: FastifyInstance) {
	const projectService = new ProjectService(fastify);

	/**
	 * GET /:id/analysis - Récupérer les analyses d'un projet
	 */
	fastify.get<{ Params: { id: string } }>(
		"/:id/analysis",
		async (request, reply) => {
			try {
				const { userId } = guardAuthenticated(request, reply);
				const analysis = await projectService.analysis.getProjectAnalyses(
					request.params.id,
					userId,
				);

				if (!analysis) {
					return reply
						.status(404)
						.send({ message: "Aucune analyse trouvée pour ce projet." });
				}

				return { data: analysis };
			} catch (error: unknown) {
				return reply.status(500).send({ error: getErrorMessage(error) });
			}
		},
	);

	fastify.patch<{
		Params: { id: string; analysisId: string };
		Body: { rating: 0 | 1 };
	}>("/:id/analysis/:analysisId/feedback", async (request, reply) => {
		try {
			const { userId } = guardAuthenticated(request, reply);
			const { rating } = request.body;

			if (rating !== 0 && rating !== 1) {
				return reply.status(400).send({ message: "Rating invalide" });
			}

			const analysis = await projectService.analysis.submitFeedback(
				request.params.analysisId,
				request.params.id,
				userId,
				rating,
			);

			if (!analysis) {
				return reply
					.status(404)
					.send({ message: "Analyse non trouvée ou feedback déjà soumis" });
			}

			return { data: analysis };
		} catch (error: unknown) {
			return reply.status(500).send({ error: getErrorMessage(error) });
		}
	});
}
