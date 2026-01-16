import type { FastifyInstance } from "fastify";

export class ProfileService {
	constructor(private fastify: FastifyInstance) {}

	async getByUserId(userId: string) {
		const { data: profile, error } = await this.fastify.supabase
			.from("profiles")
			.select("*")
			.eq("id", userId)
			.single();

		if (error) {
			this.fastify.log.error(error, `Erreur profil ID ${userId}`);
			throw error;
		}

		const {
			data: { user },
			error: authError,
		} = await this.fastify.supabase.auth.admin.getUserById(userId);

		if (authError || !user) {
			this.fastify.log.error(authError, `Erreur auth ID ${userId}`);
			throw new Error("Utilisateur non trouvé dans Auth");
		}

		return {
			...profile,
			email: user.email,
		};
	}

	async update(userId: string, updates: any) {
		if (Object.keys(updates).length === 0) return null;

		const { data, error } = await this.fastify.supabase
			.from("profiles")
			.update({
				...updates,
				updated_at: new Date().toISOString(),
			})
			.eq("id", userId)
			.select()
			.single();

		if (error) {
			this.fastify.log.error(
				error,
				`Erreur lors de la mise à jour du profil pour l'ID ${userId}`,
			);
			throw error;
		}
		return data;
	}
}
