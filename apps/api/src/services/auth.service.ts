import type { FastifyInstance } from "fastify";

export class AuthService {
	constructor(private fastify: FastifyInstance) {}

	async signUp(payload: any) {
		const {
			email,
			password,
			first_name,
			last_name,
			country,
			region,
			zip_code,
		} = payload;

		const redirectUrl = `${this.fastify.config.BACKEND_URL}/api/auth/callback`;

		const { data: authData, error: authError } =
			await this.fastify.supabase.auth.signUp({
				email,
				password,
				options: {
					data: { first_name, last_name },
					emailRedirectTo: redirectUrl,
				},
			});

		if (authError) throw authError;
		if (!authData.user)
			throw new Error("Erreur lors de la création de l'utilisateur");

		try {
			const { error: profileError } = await this.fastify.supabase
				.from("profiles")
				.upsert(
					{
						id: authData.user.id,
						first_name,
						last_name,
						country,
						region,
						zip_code,
						updated_at: new Date().toISOString(),
					},
					{
						onConflict: "id",
					},
				);

			if (profileError) throw profileError;

			return authData.user;
		} catch (error) {
			this.fastify.log.error(
				"CRITICAL: Profil fail, rollback de l'user auth:",
				error,
			);

			await this.fastify.supabase.auth.admin.deleteUser(authData.user.id);

			throw new Error("Échec de la création du profil. Veuillez réessayer.");
		}
	}

	async signIn(payload: any) {
		const { email, password } = payload;
		const { data, error } = await this.fastify.supabase.auth.signInWithPassword(
			{
				email,
				password,
			},
		);

		if (error) throw error;
		return data;
	}

	async sendResetPasswordEmail(email: string, origin: string) {
		const { error } = await this.fastify.supabase.auth.resetPasswordForEmail(
			email,
			{
				redirectTo: `${origin}/auth/reset-password`,
			},
		);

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

	private async getUserIdFromToken(token: string) {
		const {
			data: { user },
			error,
		} = await this.fastify.supabase.auth.getUser(token);
		if (error || !user) throw new Error("Jeton invalide ou expiré");
		return user.id;
	}
}
