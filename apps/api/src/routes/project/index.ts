import type { FastifyInstance } from "fastify";
import { projectAnalysisRoutes } from "./project.analysis.routes";
import { projectBulkRoutes } from "./project.bulk.routes";
import { projectCoreRoutes } from "./project.core.routes";
import { projectFilesRoutes } from "./project.files.routes";
import { projectJobsRoutes } from "./project.jobs.routes";
import { projectMessagesRoutes } from "./project.messages.routes";

export async function projectRoutes(fastify: FastifyInstance) {
	await fastify.register(projectCoreRoutes);
	await fastify.register(projectFilesRoutes);
	await fastify.register(projectJobsRoutes);
	await fastify.register(projectBulkRoutes);
	await fastify.register(projectAnalysisRoutes);
	await fastify.register(projectMessagesRoutes);
}
