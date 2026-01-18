import type { UserProfile } from "@deviscope/shared";
import { mapToCamel } from "@/utils/mapping";

export class CreditsService {
	constructor(private fastify: any) {}

	async getBalance(userId: string) {
		const { data: profile, error } = await this.fastify.supabase
			.from("profiles")
			.select("credits_balance, plan_type")
			.eq("id", userId)
			.single();

		if (error) throw error;
		return mapToCamel<UserProfile>(profile);
	}

	async useCredits(userId: string, amount: number, description: string) {
		const { error } = await this.fastify.supabase.rpc("deduct_credits", {
			p_user_id: userId,
			p_amount: amount,
			p_description: description,
		});

		if (error) {
			if (error.message.includes("Crédits insuffisants")) {
				throw new Error("INSUFFICIENT_CREDITS");
			}
			throw error;
		}
		return { success: true };
	}

	async getHistory(userId: string) {
		const { data: creditTransactions, error } = await this.fastify.supabase
			.from("credit_transactions")
			.select("*")
			.eq("profile_id", userId)
			.order("created_at", { ascending: false })
			.limit(20);

		if (error) throw error;
		return mapToCamel(creditTransactions
			
		);
	}

	async addCredits(
		userId: string,
		amount: number,
		description: string,
		type: "purchase" | "bonus" | "reset" = "purchase",
	) {
		const { error } = await this.fastify.supabase.rpc("add_credits", {
			p_user_id: userId,
			p_amount: amount,
			p_description: description,
			p_type: type,
		});

		if (error) {
			this.fastify.log.error(`Erreur addCredits: ${error.message}`);
			throw error;
		}

		return { success: true };
	}
}
