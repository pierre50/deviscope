import type { FastifyInstance } from "fastify";
import { authenticate, optionalAuthenticate } from "../hooks/auth";
import { authRoutes } from "./auth.routes";
import { billingRoutes } from "./billing.routes";
import { contactRoutes } from "./contact.routes";
import { profileRoutes } from "./profile.routes";
import { projectRoutes } from "./project.routes";

export async function apiRoutes(fastify: FastifyInstance) {
	fastify.register(contactRoutes);
	fastify.register(authRoutes, { prefix: "/auth" });

	// ✅ SCOPE HYBRIDE (Projets)
	// Ici on accepte les invités (via session_id) ET les membres (via user_id)
	fastify.register(async (hybridScope) => {
		hybridScope.addHook("preHandler", optionalAuthenticate);

		hybridScope.register(projectRoutes, { prefix: "/projects" });
	});

	// ✅ SCOPE STRICT (Privé)
	fastify.register(async (protectedScope) => {
		protectedScope.addHook("preHandler", authenticate); // Celui qui 401

		protectedScope.register(profileRoutes, { prefix: "/profiles" });
		protectedScope.register(billingRoutes, { prefix: "/billing" });
	});
}
