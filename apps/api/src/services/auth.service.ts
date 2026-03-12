import type { FastifyInstance } from "fastify";
import { OAuth2Client } from "google-auth-library";
import { BillingService } from "./billing.service";
import { MailService } from "./mail.service";
import { ProfileService } from "./profile.service";

export class AuthService {
	private profileService: ProfileService;
	private billingService: BillingService;
	private mailService: MailService;
	private googleClient: OAuth2Client;

	constructor(private fastify: FastifyInstance) {
		this.profileService = new ProfileService(fastify);
		this.billingService = new BillingService(fastify);
		this.mailService = new MailService(fastify);
		this.googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
	}

	async signInWithGoogle(credential: string) {
		// 1. Vérifier le token JWT avec la librairie officielle Google
		const ticket = await this.googleClient.verifyIdToken({
			idToken: credential,
			audience: this.fastify.config.GOOGLE_CLIENT_ID,
		});

		const googleUser = ticket.getPayload();
		if (!googleUser || !googleUser.email) {
			throw new Error("Token Google invalide ou email manquant");
		}

		// 2. Gérer l'utilisateur dans Supabase Auth (Admin)
		const { data: authData, error: authError } =
			await this.fastify.supabase.auth.admin.createUser({
				email: googleUser.email,
				email_confirm: true,
				user_metadata: {
					full_name: googleUser.name,
					avatar_url: googleUser.picture,
					provider: "google",
				},
			});

		let userId: string;
		if (authError?.message?.includes("already been registered")) {
			// Récupérer l'ID de l'utilisateur existant
			const { data: existing } =
				await this.fastify.supabase.auth.admin.listUsers();
			const existingUser = existing.users.find(
				(u) => u.email === googleUser.email,
			);
			if (!existingUser) throw new Error("Utilisateur introuvable");
			userId = existingUser.id;
		} else if (authError) {
			throw authError;
		} else {
			userId = authData.user.id;
		}

		// 3. Procédure de connexion via mot de passe temporaire
		const tempPassword = crypto.randomUUID();
		await this.fastify.supabase.auth.admin.updateUserById(userId, {
			password: tempPassword,
		});

		const { data: sessionData, error: sessionError } =
			await this.fastify.supabase.auth.signInWithPassword({
				email: googleUser.email,
				password: tempPassword,
			});

		if (sessionError || !sessionData.session) throw sessionError;

		// 4. Préparer les données (nom/prénom) depuis le payload Google
		const firstName =
			googleUser.given_name || googleUser.name?.split(" ")[0] || "Prénom";
		const lastName =
			googleUser.family_name ||
			googleUser.name?.split(" ").slice(1).join(" ") ||
			"Nom";

		// 5. Ta logique de Profil (Sécurisée contre l'écrasement du rôle/plan)
		const { data: existingProfile } = await this.fastify.supabase
			.from("profiles")
			.select("id")
			.eq("id", userId)
			.single();

		if (existingProfile) {
			// On met à jour uniquement les infos de base
			const { error: updateError } = await this.fastify.supabase
				.from("profiles")
				.update({
					first_name: firstName,
					last_name: lastName,
					avatar_url: googleUser.picture ?? null,
					updated_at: new Date().toISOString(),
				})
				.eq("id", userId);

			if (updateError) throw updateError;
		} else {
			// Nouveau compte : on initialise tout
			const { error: insertError } = await this.fastify.supabase
				.from("profiles")
				.insert({
					id: userId,
					first_name: firstName,
					last_name: lastName,
					avatar_url: googleUser.picture ?? null,
					role: "user",
					plan_type: "free",
					subscription_status: "inactive",
					updated_at: new Date().toISOString(),
				});

			if (insertError) throw insertError;
		}

		// 6. Récupérer le profil complet via ton service dédié
		const profile = await this.profileService.getByUserId(userId);

		return {
			session: {
				accessToken: sessionData.session.access_token,
				refreshToken: sessionData.session.refresh_token,
				expiresAt: sessionData.session.expires_at,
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
