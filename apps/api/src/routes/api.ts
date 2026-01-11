import type { FastifyInstance } from "fastify";
import { authenticate } from "../hooks/auth";
import { profileRoutes } from "./profile.routes"
import { projectRoutes } from "./project.routes";

export async function apiRoutes(fastify: FastifyInstance) {
	// 🛡️ Ce hook s'applique à TOUTES les routes enregistrées dans ce plugin
	fastify.addHook("preHandler", authenticate);

	// On enregistre tes sous-fichiers de routes
	fastify.register(profileRoutes);
	fastify.register(projectRoutes);
}
