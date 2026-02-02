import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { AuthService } from "@/services/auth.service";

/**
 * Schémas de validation
 */
const signUpSchema = z.object({
	email: z.string().email("Email invalide"),
	password: z
		.string()
		.min(8, "Min 8 caractères")
		.regex(
			/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
			"Min 1 majuscule, 1 minuscule, 1 chiffre",
		),
});

const signInSchema = z.object({
	email: z.string().email("Email invalide"),
	password: z.string().min(1, "Mot de passe requis"),
});

const resetPasswordSchema = z.object({
	password: z
		.string()
		.min(8, "Min 8 caractères")
		.regex(
			/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
			"Min 1 majuscule, 1 minuscule, 1 chiffre",
		),
});

const forgotPasswordSchema = z.object({
	email: z.string().email("Email invalide"),
});

export async function authRoutes(fastify: FastifyInstance) {
	const authService = new AuthService(fastify);

	/**
	 * GET /callback - OAuth callback
	 */
	fastify.get<{ Querystring: { code?: string; error?: string } }>(
		"/callback",
		async (request, reply) => {
			const { code, error } = request.query;

			// ✅ Vérifier les erreurs OAuth
			if (error) {
				return reply.redirect(
					`${fastify.config.FRONTEND_URL}/login?error=${error}`,
				);
			}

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
		},
	);

	/**
	 * POST /signup - Créer un compte
	 * ✅ Validation Zod
	 * ✅ Email de confirmation
	 */
	fastify.post<{ Body: z.infer<typeof signUpSchema> }>(
		"/signup",
		async (request, reply) => {
			// ✅ Valider les données
			const validation = signUpSchema.safeParse(request.body);

			if (!validation.success) {
				return reply.status(400).send({
					message: "Erreur de validation",
					errors: validation.error.flatten().fieldErrors,
				});
			}

			try {
				await authService.signUp(validation.data);

				return reply.status(201).send({
					success: true,
					message: "Inscription réussie, vérifiez vos emails.",
				});
			} catch (error: any) {
				fastify.log.error(error);

				// ✅ Ne pas révéler les détails exacts
				if (error.message.includes("already exists")) {
					return reply.status(409).send({
						message: "Cet email est déjà utilisé",
					});
				}

				return reply.status(400).send({
					message: error.message || "Erreur lors de l'inscription",
				});
			}
		},
	);

	/**
	 * POST /signin - Se connecter
	 * ✅ Validation Zod
	 * ✅ Rate limiting recommandé
	 */
	fastify.post<{ Body: z.infer<typeof signInSchema> }>(
		"/signin",
		async (request, reply) => {
			// ✅ Valider les données
			const validation = signInSchema.safeParse(request.body);

			if (!validation.success) {
				return reply.status(400).send({
					message: "Erreur de validation",
					errors: validation.error.flatten().fieldErrors,
				});
			}

			try {
				const data = await authService.signIn(validation.data);

				return reply.status(200).send({
					data,
					success: true,
				});
			} catch (error: any) {
				fastify.log.error(error);

				// ✅ Message générique (sécurité: ne pas dire si email existe)
				return reply.status(401).send({
					message: "Identifiants invalides",
				});
			}
		},
	);

	/**
	 * POST /forgot-password - Demander une réinitialisation
	 * ✅ Validation Zod
	 * ✅ Rate limiting recommandé
	 */
	fastify.post<{ Body: z.infer<typeof forgotPasswordSchema> }>(
		"/forgot-password",
		async (request, reply) => {
			// ✅ Valider l'email
			const validation = forgotPasswordSchema.safeParse(request.body);

			if (!validation.success) {
				return reply.status(400).send({
					message: "Erreur de validation",
					errors: validation.error.flatten().fieldErrors,
				});
			}

			try {
				const origin = request.headers.origin || fastify.config.FRONTEND_URL;

				await authService.sendResetPasswordEmail(validation.data.email, origin);

				// ✅ Réponse générique (sécurité: ne pas révéler si email existe)
				return reply.status(200).send({
					success: true,
					message:
						"Si cet email existe, un lien de réinitialisation a été envoyé",
				});
			} catch (error: any) {
				fastify.log.error(error);

				return reply.status(500).send({
					message: "Erreur lors de l'envoi du lien",
				});
			}
		},
	);

	/**
	 * POST /reset-password - Réinitialiser le mot de passe
	 * ✅ Validation Zod
	 * ✅ Vérification du token
	 * ✅ Rate limiting recommandé
	 */
	fastify.post<{ Body: z.infer<typeof resetPasswordSchema> }>(
		"/reset-password",
		async (request, reply) => {
			// ✅ Valider le mot de passe
			const validation = resetPasswordSchema.safeParse(request.body);

			if (!validation.success) {
				return reply.status(400).send({
					message: "Erreur de validation",
					errors: validation.error.flatten().fieldErrors,
				});
			}

			// ✅ Vérifier le token
			const authHeader = request.headers.authorization;
			const token = authHeader?.split(" ")[1];

			if (!token) {
				return reply.status(401).send({
					message: "Token manquant ou invalide",
				});
			}

			try {
				await authService.resetPasswordWithToken(
					token,
					validation.data.password,
				);

				return reply.status(200).send({
					success: true,
					message: "Mot de passe mis à jour avec succès",
				});
			} catch (error: any) {
				fastify.log.error(error);

				// ✅ Distinc les erreurs
				if (error.message.includes("expired")) {
					return reply.status(401).send({
						message: "Le lien a expiré, demandez une nouvelle réinitialisation",
					});
				}

				if (error.message.includes("invalid")) {
					return reply.status(401).send({
						message: "Token invalide",
					});
				}

				return reply.status(400).send({
					message: "Erreur lors de la mise à jour du mot de passe",
				});
			}
		},
	);
}
