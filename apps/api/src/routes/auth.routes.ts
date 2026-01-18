import type { FastifyInstance } from "fastify";
import { AuthService } from "@/services/auth.service";

export async function authRoutes(fastify: FastifyInstance) {
	const authService = new AuthService(fastify);

	fastify.get("/auth/callback", async (request, reply) => {
		const { code } = request.query as { code: string };

		if (!code) {
			return reply.redirect(
				`${fastify.config.FRONTEND_URL}/login?error=no_code`,
			);
		}

		try {
			const { accessToken, refreshToken } =
				await authService.exchangeCodeForSession(code);

			const frontendUrl = new URL(
				`${fastify.config.FRONTEND_URL}/auth/session`,
			);
			frontendUrl.searchParams.set("access_token", accessToken);
			frontendUrl.searchParams.set("refresh_token", refreshToken);

			return reply.redirect(frontendUrl.toString());
		} catch (error: any) {
			fastify.log.error(error);
			return reply.redirect(
				`${fastify.config.FRONTEND_URL}/login?error=auth_failed`,
			);
		}
	});

	fastify.post("/auth/signup", async (request, reply) => {
		try {
			await authService.signUp(request.body as any);
			return {
				success: true,
				message: "Inscription réussie, vérifiez vos emails.",
			};
		} catch (error: any) {
			return reply.status(400).send({ message: error.message });
		}
	});

	fastify.post("/auth/signin", async (request, reply) => {
		try {
			const data = await authService.signIn(request.body as any);
			return { data, success: true };
		} catch (error: any) {
			console.log(error);
			return reply.status(401).send({ message: "Identifiants invalides" });
		}
	});

	fastify.post("/auth/forgot-password", async (request, reply) => {
		try {
			const { email } = request.body as { email: string };

			if (!email || typeof email !== "string" || !email.includes("@")) {
				return reply.status(400).send({ message: "Email valide requis" });
			}

			const origin = request.headers.origin || "http://localhost:3000";

			await authService.sendResetPasswordEmail(email, origin);

			return { success: true, message: "Email de réinitialisation envoyé" };
		} catch (error: any) {
			return reply.status(400).send({ message: error.message });
		}
	});

	fastify.post("/auth/reset-password", async (request, reply) => {
		const { password } = request.body as { password: string };
		const authHeader = request.headers.authorization;
		const token = authHeader?.split(" ")[1];

		if (!token) {
			return reply.status(401).send({ message: "Token manquant" });
		}

		try {
			await authService.resetPasswordWithToken(token, password);
			return { message: "Mot de passe mis à jour" };
		} catch (error: any) {
			fastify.log.error(error);
			return reply
				.status(400)
				.send({ message: "Erreur lors de la mise à jour" });
		}
	});
}
