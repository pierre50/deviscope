import type { FastifyInstance } from "fastify";
import { AuthService } from "../services/auth.service";

export async function authRoutes(fastify: FastifyInstance) {
	const authService = new AuthService(fastify);

	fastify.get("/auth/callback", async (request, reply) => {
		const { code } = request.query as { code: string };

		if (!code) {
			return reply.redirect(
				`${fastify.config.FRONTEND_URL}/login?error=no_code`,
			);
		}

		const { data, error } =
			await fastify.supabase.auth.exchangeCodeForSession(code);

		if (error || !data.session) {
			fastify.log.error(error);
			return reply.redirect(
				`${fastify.config.FRONTEND_URL}/login?error=auth_failed`,
			);
		}

		const frontendUrl = new URL(`${fastify.config.FRONTEND_URL}/auth/session`);
		frontendUrl.searchParams.set("access_token", data.session.access_token);
		frontendUrl.searchParams.set("refresh_token", data.session.refresh_token);

		return reply.redirect(frontendUrl.toString());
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
			return reply.status(401).send({ message: "Identifiants invalides" });
		}
	});

	fastify.post("/auth/forgot-password", async (request, reply) => {
		try {
			const { email } = request.body as { email: string };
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
			const {
				data: { user },
				error: authError,
			} = await fastify.supabase.auth.getUser(token);

			if (authError || !user) {
				return reply.status(401).send({ message: "Lien expiré ou invalide" });
			}

			const { error: updateError } =
				await fastify.supabase.auth.admin.updateUserById(user.id, {
					password: password,
				});

			if (updateError) throw updateError;

			return { message: "Mot de passe mis à jour" };
		} catch (error: any) {
			fastify.log.error(error);
			return reply
				.status(400)
				.send({ message: "Erreur lors de la mise à jour" });
		}
	});
}
