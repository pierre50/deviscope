import type { FastifyInstance } from "fastify";
import { supabase } from "../lib/supabase";
import { ProfileService } from "../services/profile.service";

export async function profileRoutes(fastify: FastifyInstance) {
	fastify.get("/profiles/me", async (request, reply) => {
		const authHeader = request.headers.authorization;
		if (!authHeader) return reply.status(401).send({ error: "Token manquant" });

		const token = authHeader.replace("Bearer ", "");
		const {
			data: { user },
			error,
		} = await supabase.client.auth.getUser(token);

		if (error || !user)
			return reply.status(401).send({ error: "Session invalide" });

		const profile = await ProfileService.getByUserId(user.id);
		return { data: profile };
	});

	fastify.patch("/profiles/me", async (request, reply) => {
		const authHeader = request.headers.authorization;
		if (!authHeader) return reply.status(401).send({ error: "Token manquant" });

		const token = authHeader.replace("Bearer ", "");
		const {
			data: { user },
		} = await supabase.client.auth.getUser(token);

		if (!user) return reply.status(401).send({ error: "Session invalide" });

		const updates = request.body;
		const profile = await ProfileService.update(user.id, updates);

		return { data: profile, success: true };
	});
}
