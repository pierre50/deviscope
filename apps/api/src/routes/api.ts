import type { FastifyInstance } from "fastify";
import { authenticate, optionalAuthenticate } from "../hooks/auth";
import { authRoutes } from "./auth.routes";
import { billingRoutes } from "./billing.routes";
import { contactRoutes } from "./contact.routes";
import { profileRoutes } from "./profile.routes";
import { projectRoutes } from "./project/index";

export async function apiRoutes(fastify: FastifyInstance) {
	fastify.register(contactRoutes);
	fastify.register(authRoutes, { prefix: "/auth" });

	fastify.register(async (hybridScope) => {
		hybridScope.addHook("preHandler", optionalAuthenticate);

		hybridScope.register(projectRoutes, { prefix: "/projects" });
	});

	fastify.register(async (protectedScope) => {
		protectedScope.addHook("preHandler", authenticate);

		protectedScope.register(profileRoutes, { prefix: "/profiles" });
		protectedScope.register(billingRoutes, { prefix: "/billing" });
	});
}
