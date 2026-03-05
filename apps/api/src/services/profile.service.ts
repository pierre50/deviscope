import type { UserProfile, UserStats } from "@deviscope/shared";
import type { FastifyInstance } from "fastify";
import { mapToCamel } from "@/utils/mapping";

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

		return mapToCamel<UserProfile>({
			...profile,
			email: user.email,
		});
	}

	async update(userId: string, updates: Partial<UserProfile>) {
		if (Object.keys(updates).length === 0) return null;

		const { data: profile, error } = await this.fastify.supabase
			.from("profiles")
			.update({
				first_name: updates.firstName,
				last_name: updates.lastName,
				zip_code: updates.zipCode,
				region: updates.region,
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
		return mapToCamel<UserProfile>(profile);
	}

	async getStats(userId: string): Promise<UserStats> {
		const [
			{ count: totalSimulations },
			{ count: totalQuoteAnalyses },
			{ count: totalProjects },
			{ data: lastActivity },
		] = await Promise.all([
			this.fastify.supabase
				.from("project_analyses")
				.select("*", { count: "exact", head: true })
				.eq("user_id", userId)
				.eq("type", "simulation"),

			this.fastify.supabase
				.from("project_analyses")
				.select("*", { count: "exact", head: true })
				.eq("user_id", userId)
				.eq("type", "quote_analysis"),

			this.fastify.supabase
				.from("projects")
				.select("*", { count: "exact", head: true })
				.eq("user_id", userId)
				.eq("status", "pending"),

			this.fastify.supabase
				.from("project_analyses")
				.select("created_at")
				.eq("user_id", userId)
				.in("type", ["simulation", "quote_analysis"])
				.order("created_at", { ascending: false })
				.limit(1)
				.single(),
		]);

		const sims = totalSimulations ?? 0;
		const quotes = totalQuoteAnalyses ?? 0;

		return {
			totalSimulations: sims,
			totalQuoteAnalyses: quotes,
			totalAnalysesDone: sims + quotes,
			totalProjects: totalProjects ?? 0,
			lastActivityAt: lastActivity?.created_at ?? null,
		};
	}

	async updatePassword(
		userId: string,
		currentPassword: string,
		newPassword: string,
	) {
		const {
			data: { user },
			error: userError,
		} = await this.fastify.supabase.auth.admin.getUserById(userId);

		if (userError || !user?.email) {
			throw new Error("Utilisateur introuvable");
		}

		const { error: signInError } =
			await this.fastify.supabase.auth.signInWithPassword({
				email: user.email,
				password: currentPassword,
			});

		if (signInError) {
			const error = new Error("Mot de passe actuel incorrect");
			(error as any).statusCode = 401;
			throw error;
		}

		const { error: updateError } =
			await this.fastify.supabase.auth.admin.updateUserById(userId, {
				password: newPassword,
			});

		if (updateError) throw updateError;

		return { success: true };
	}
}
