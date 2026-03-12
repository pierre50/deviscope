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
		// Supabase échange le code contre une session
		const { data, error } =
			await this.fastify.supabase.auth.exchangeCodeForSession(code);

		if (error || !data.session || !data.user) {
			throw error || new Error("Session Google invalide");
		}

		const user = data.user;
		const userId = user.id;

		// Extraire nom / prénom / avatar depuis metadata
		const firstName =
			user.user_metadata?.given_name ||
			user.user_metadata?.full_name?.split(" ")[0] ||
			"Prénom";
		const lastName =
			user.user_metadata?.family_name ||
			user.user_metadata?.full_name?.split(" ").slice(1).join(" ") ||
			"Nom";
		const avatar = user.user_metadata?.avatar_url ?? null;

		// Vérifier ou créer le profil
		const { data: existingProfile } = await this.fastify.supabase
			.from("profiles")
			.select("id")
			.eq("id", userId)
			.single();

		if (existingProfile) {
			await this.fastify.supabase
				.from("profiles")
				.update({
					first_name: firstName,
					last_name: lastName,
					avatar_url: avatar,
					updated_at: new Date().toISOString(),
				})
				.eq("id", userId);
		} else {
			await this.fastify.supabase.from("profiles").insert({
				id: userId,
				first_name: firstName,
				last_name: lastName,
				avatar_url: avatar,
				role: "user",
				plan_type: "free",
				subscription_status: "inactive",
				updated_at: new Date().toISOString(),
			});
		}

		const profile = await this.profileService.getByUserId(userId);

		return {
			session: {
				accessToken: data.session.access_token,
				refreshToken: data.session.refresh_token,
				expiresAt: data.session.expires_at,
			},
			profile,
		};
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
			.from("project-files")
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
