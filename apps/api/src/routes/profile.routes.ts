import type { FastifyInstance } from "fastify";
import { AuthService } from "@/services/auth.service";
import { ProfileService } from "@/services/profile.service";

export async function profileRoutes(fastify: FastifyInstance) {
	const profileService = new ProfileService(fastify);
	const authService = new AuthService(fastify);

	fastify.get("/me", async (request) => {
		const userId = (request.user as any).id;
		const profile = await profileService.getByUserId(userId);
		return { data: profile };
	});

	fastify.patch("/me", async (request) => {
		const userId = (request.user as any).id;

		const { firstName, lastName, zipCode, region } = request.body as any;

		const profile = await profileService.update(userId, {
			firstName,
			lastName,
			zipCode,
			region,
		});
		return { data: profile, success: true };
	});

	fastify.delete("/me", async (request, reply) => {
		const authHeader = request.headers.authorization;
		if (!authHeader) return reply.status(401).send({ message: "Non autorisé" });

		const token = authHeader.replace("Bearer ", "");

		try {
			const userId = await authService.getUserIdFromToken(token);
			await authService.deleteUserFull(userId);

			return reply.status(204).send();
		} catch (error) {
			return reply
				.status(500)
				.send({ message: "Erreur lors de la suppression du compte" });
		}
	});

	// profileRoutes.ts
	fastify.patch("/password", async (request, reply) => {
		const userId = (request.user as any).id;
		const { currentPassword, newPassword } = request.body as any;

		if (!currentPassword || !newPassword || newPassword.length < 6) {
			return reply
				.status(400)
				.send({ message: "Données invalides ou mot de passe trop court" });
		}

		try {
			await profileService.updatePassword(userId, currentPassword, newPassword);

			return { success: true, message: "Mot de passe mis à jour" };
		} catch (error: any) {
			const statusCode = error.statusCode || 500;
			return reply.status(statusCode).send({ message: error.message });
		}
	});
}
