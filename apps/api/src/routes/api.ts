import type { FastifyInstance } from "fastify";
import { authenticate } from "../hooks/auth";
import { authRoutes } from "./auth.routes";
import { profileRoutes } from "./profile.routes";
import { projectRoutes } from "./project.routes";

export async function apiRoutes(fastify: FastifyInstance) {
	fastify.register(authRoutes);

	fastify.register(async (protectedScope) => {
		protectedScope.addHook("preHandler", authenticate);

		protectedScope.register(profileRoutes);
		protectedScope.register(projectRoutes);
	});
}
