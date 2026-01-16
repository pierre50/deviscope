import type { FastifyInstance } from "fastify";
import { ProfileService } from "../services/profile.service";

export async function profileRoutes(fastify: FastifyInstance) {
	const profileService = new ProfileService(fastify);

	fastify.get("/profiles/me", async (request) => {
		const userId = (request.user as any).id;
		const profile = await profileService.getByUserId(userId);
		return { data: profile };
	});

	fastify.patch("/profiles/me", async (request) => {
		const userId = (request.user as any).id;
		const updates = request.body;

		const profile = await profileService.update(userId, updates);
		return { data: profile, success: true };
	});
}
