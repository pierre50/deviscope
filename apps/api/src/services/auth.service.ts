import type { FastifyInstance } from "fastify";
import { BillingService } from "./billing.service";
import { MailService } from "./mail.service";
import { ProfileService } from "./profile.service";

export class AuthService {
	private profileService: ProfileService;
	private billingService: BillingService;
	private mailService: MailService;

	constructor(private fastify: FastifyInstance) {
		this.profileService = new ProfileService(fastify);
		this.billingService = new BillingService(fastify);
		this.mailService = new MailService(fastify);
	}

	async signInWithGoogle(code: string) {
		// 1. Échanger le code Google contre une session Supabase
		const { data: authData, error: authError } =
			await this.fastify.supabase.auth.exchangeCodeForSession(code);

		if (authError || !authData.user || !authData.session) {
			throw new Error(
				authError?.message || "Échec de l'authentification Google",
			);
		}

		const user = authData.user;

		// 2. Créer ou mettre à jour le profil (Upsert)
		// Google nous donne souvent le nom dans user_metadata
		try {
			const { error: profileError } = await this.fastify.supabase
				.from("profiles")
				.upsert(
					{
						id: user.id,
						first_name: user.user_metadata.full_name?.split(" ")[0] || "Prénom",
						last_name: user.user_metadata.full_name?.split(" ")[1] || "Nom",
						email: user.email,
						updated_at: new Date().toISOString(),
						// On laisse zipCode/region vide au début pour le social login
					},
					{ onConflict: "id" },
				);

			if (profileError) throw profileError;

			const profile = await this.profileService.getByUserId(user.id);

			return {
				session: {
					accessToken: authData.session.access_token,
					refreshToken: authData.session.refresh_token,
					expiresAt: authData.session.expires_at,
				},
				profile,
			};
		} catch (error) {
			this.fastify.log.error(error, "Erreur lors du social sync profile");
			throw new Error("Impossible de synchroniser votre profil Google.");
		}
	}

	async signUp(payload: any) {
		const { email, password, firstName, lastName, country, region, zipCode } =
			payload;

		const { data: authData, error: authError } =
			await this.fastify.supabase.auth.signUp({
				email,
				password,
				options: {
					data: { first_name: firstName, last_name: lastName },
				},
			});

		if (authError?.message?.toLowerCase().includes("already registered")) {
			const { data: signInData, error: signInError } =
				await this.fastify.supabase.auth.signInWithPassword({
					email,
					password,
				});

			if (signInError || !signInData.user || !signInData.session) {
				this.mailService.sendAlreadyRegisteredEmail(email).catch((err) => {
					this.fastify.log.warn(
						`Failed to send already registered email: ${err}`,
					);
				});
				throw Object.assign(
					new Error("Identifiants invalides ou compte déjà existant."),
					{ statusCode: 401 },
				);
			}

			const profile = await this.profileService.getByUserId(signInData.user.id);

			return {
				session: {
					accessToken: signInData.session.access_token,
					refreshToken: signInData.session.refresh_token,
					expiresAt: signInData.session.expires_at,
				},
				profile,
			};
		}

		if (authError) throw authError;
		if (!authData.user || !authData.session)
			throw new Error("Erreur lors de la création de l'utilisateur");

		try {
			const { error: profileError } = await this.fastify.supabase
				.from("profiles")
				.upsert(
					{
						id: authData.user.id,
						first_name: firstName,
						last_name: lastName,
						country,
						region,
						zip_code: zipCode,
						updated_at: new Date().toISOString(),
					},
					{ onConflict: "id" },
				);

			if (profileError) throw profileError;

			const profile = await this.profileService.getByUserId(authData.user.id);

			this.mailService.sendWelcomeEmail(email, firstName).catch((err) => {
				this.fastify.log.warn(`Failed to send welcome email: ${err}`);
			});

			return {
				session: {
					accessToken: authData.session.access_token,
					refreshToken: authData.session.refresh_token,
					expiresAt: authData.session.expires_at,
				},
				profile,
			};
		} catch (error) {
			this.fastify.log.error(
				error,
				"CRITICAL: Profil fail, rollback de l'user auth",
			);

			await this.fastify.supabase.auth.admin.deleteUser(authData.user.id);

			throw new Error("Échec de la création du profil. Veuillez réessayer.");
		}
	}

	async signIn(payload: any) {
		const { email, password } = payload;

		const { data: authData, error: authError } =
			await this.fastify.supabase.auth.signInWithPassword({
				email,
				password,
			});

		if (authError || !authData.user || !authData.session) {
			this.fastify.log.warn({ email }, "Échec de connexion Supabase Auth");
			const error = new Error(authError?.message || "Identifiants invalides");
			(error as any).statusCode = 401;
			throw error;
		}

		const userId = authData.user.id;

		try {
			const profile = await this.profileService.getByUserId(userId);

			return {
				session: {
					accessToken: authData.session.access_token,
					refreshToken: authData.session.refresh_token,
					expiresAt: authData.session.expires_at,
				},
				profile,
			};
		} catch (err) {
			this.fastify.log.error(
				{ userId },
				"Utilisateur authentifié mais profil introuvable",
			);
			const profileError = new Error(
				"Profil utilisateur incomplet ou inexistant",
			);
			(profileError as any).statusCode = 403;
			throw profileError;
		}
	}

	async sendResetPasswordEmail(email: string, origin: string) {
		const { error } = await this.fastify.supabase.auth.resetPasswordForEmail(
			email,
			{ redirectTo: `${origin}/auth/session?type=recovery` },
		);

		if (error) throw error;
		return { success: true };
	}

	async sendVerificationEmail(email: string, origin: string) {
		const { error } = await this.fastify.supabase.auth.signInWithOtp({
			email,
			options: {
				emailRedirectTo: `${origin}/auth/session?type=signup`,
			},
		});

		if (error) throw error;
		return { success: true };
	}

	async updateUserPassword(password: string, userToken: string) {
		const { data, error } =
			await this.fastify.supabase.auth.admin.updateUserById(
				await this.getUserIdFromToken(userToken),
				{ password },
			);

		if (error) throw error;
		return data;
	}

	async exchangeCodeForSession(code: string) {
		const { data, error } =
			await this.fastify.supabase.auth.exchangeCodeForSession(code);

		if (error) throw error;
		if (!data.session) throw new Error("Aucune session créée");

		return {
			accessToken: data.session.access_token,
			refreshToken: data.session.refresh_token,
		};
	}

	async resetPasswordWithToken(token: string, password: string) {
		const {
			data: { user },
			error: authError,
		} = await this.fastify.supabase.auth.getUser(token);

		if (authError || !user) throw new Error("Lien expiré ou invalide");

		const { error: updateError } =
			await this.fastify.supabase.auth.admin.updateUserById(user.id, {
				password,
			});

		if (updateError) throw updateError;
	}

	async deleteUserFull(userId: string) {
		const { data: profile } = await this.fastify.supabase
			.from("profiles")
			.select("stripe_customer_id, subscription_status")
			.eq("id", userId)
			.single();

		if (
			profile?.stripe_customer_id &&
			profile.subscription_status === "active"
		) {
			await this.billingService.cancelActiveSubscriptions(
				profile.stripe_customer_id,
			);
		}

		await this.fastify.supabase.storage
			.from("documents")
			.remove([`${userId}/`]);

		const { error } = await this.fastify.supabase.auth.admin.deleteUser(userId);
		if (error) throw error;
	}

	async getUserIdFromToken(token: string) {
		const {
			data: { user },
			error,
		} = await this.fastify.supabase.auth.getUser(token);
		if (error || !user) throw new Error("Jeton invalide ou expiré");
		return user.id;
	}
}
