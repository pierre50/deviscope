import type { FastifyInstance } from "fastify";
import { guardAuthenticated } from "@/routes/guards/project.guards";
import { ProjectService } from "@/services/project";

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
			} catch (error: any) {
				return reply.status(500).send({ error: error.message });
			}
		},
	);
}
