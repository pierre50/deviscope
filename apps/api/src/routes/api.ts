import type { FastifyInstance } from "fastify";
import { authenticate } from "../hooks/auth";
import { authRoutes } from "./auth.routes";
import { billingRoutes } from "./billing.routes";
import { profileRoutes } from "./profile.routes";
import { projectRoutes } from "./project.routes";

export async function apiRoutes(fastify: FastifyInstance) {
	fastify.register(authRoutes);

	fastify.register(async (protectedScope) => {
		protectedScope.addHook("preHandler", authenticate);

		protectedScope.register(profileRoutes, { prefix: "/profiles" });
		protectedScope.register(projectRoutes, { prefix: "/projects" });
		protectedScope.register(billingRoutes, { prefix: "/billing" });
	});
}
