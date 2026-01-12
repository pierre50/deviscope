import type { FastifyInstance } from "fastify";
import { authenticate } from "../hooks/auth";
import { profileRoutes } from "./profile.routes";
import { projectRoutes } from "./project.routes";

export async function apiRoutes(fastify: FastifyInstance) {
	fastify.addHook("preHandler", authenticate);

	fastify.register(profileRoutes);
	fastify.register(projectRoutes);
}
