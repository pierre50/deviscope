import type { FastifyInstance } from "fastify";

export class ProfileService {
	constructor(private fastify: FastifyInstance) {}

	async getByUserId(userId: string) {
		const { data, error } = await this.fastify.supabase
			.from("profiles")
			.select("*")
			.eq("id", userId)
			.single();

		if (error) {
			this.fastify.log.error(
				`Erreur lors de la récupération du profil pour l'ID ${userId}:`,
				error,
			);
			throw error;
		}
		return data;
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
				`Erreur lors de la mise à jour du profil pour l'ID ${userId}:`,
				error,
			);
			throw error;
		}
		return data;
	}
}
