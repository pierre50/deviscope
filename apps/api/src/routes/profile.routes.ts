import type { FastifyInstance } from "fastify";
import { ProfileService } from "../services/profile.service";

export async function profileRoutes(fastify: FastifyInstance) {
	fastify.get("/profiles/me", async (request: any) => {
		const profile = await ProfileService.getByUserId(request.user.id);
		return { data: profile };
	});

	fastify.patch("/profiles/me", async (request: any) => {
		const updates = request.body;
		const profile = await ProfileService.update(request.user.id, updates);
		return { data: profile, success: true };
	});
}
