import type { UserProfile } from "@deviscope/shared";
import type { FastifyInstance } from "fastify";
import Stripe from "stripe";
import { mapToCamel } from "@/utils/mapping";

export class BillingService {
	constructor(private fastify: FastifyInstance) {}

	/**
	 * Récupérer le profil de facturation (plan + stripe customer)
	 */
	async getProfile(userId: string) {
		const { data: profile, error } = await this.fastify.supabase
			.from("profiles")
			.select("id, plan_type, stripe_customer_id")
			.eq("id", userId)
			.single();

		if (error) throw error;
		return mapToCamel<UserProfile>(profile);
	}

	/**
	 * Récupérer l'historique des factures Stripe
	 */
	async getInvoiceHistory(stripeCustomerId: string) {
		const stripe = new Stripe(this.fastify.config.STRIPE_SECRET_KEY);

		const invoices = await stripe.invoices.list({
			customer: stripeCustomerId,
			limit: 20,
		});

		return invoices.data;
	}
}
