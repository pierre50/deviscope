import { SUBSCRIPTION_PLANS } from "@deviscope/shared";
import type { FastifyInstance } from "fastify";
import Stripe from "stripe";

const FREE_PROJECT_LIMIT = 5;

export async function stripeWebhook(fastify: FastifyInstance) {
	const stripe = new Stripe(fastify.config.STRIPE_SECRET_KEY);

	fastify.addContentTypeParser(
		"application/json",
		{ parseAs: "buffer" },
		(req, body, done) => {
			done(null, body);
		},
	);

	// ✅ Récupérer l'utilisateur par Customer ID
	const getUserByCustomerId = async (
		customerId: string | Stripe.Customer | Stripe.DeletedCustomer,
	) => {
		if (!customerId) return null;

		const { data: profiles } = await fastify.supabase
			.from("profiles")
			.select("id")
			.eq("stripe_customer_id", customerId);

		return profiles?.[0]?.id ?? null;
	};

	// ✅ Mettre à jour le plan
	const updatePlanType = async (userId: string, planType: "pro" | "free") => {
		await fastify.supabase
			.from("profiles")
			.update({ plan_type: planType })
			.eq("id", userId);

		fastify.log.info(`✅ Utilisateur ${userId} plan: ${planType}`);
	};

	// ✅ Nettoyer les projets en trop
	const deleteExcessProjects = async (userId: string) => {
		const { data: projects } = await fastify.supabase
			.from("projects")
			.select("id")
			.eq("user_id", userId)
			.eq("status", "active")
			.order("created_at", { ascending: false });

		if (projects && projects.length > FREE_PROJECT_LIMIT) {
			const projectsToDelete = projects.slice(FREE_PROJECT_LIMIT);
			const idsToDelete = projectsToDelete.map((p) => p.id);

			await fastify.supabase.from("projects").delete().in("id", idsToDelete);

			fastify.log.info(
				`🗑️ ${idsToDelete.length} projets supprimés pour ${userId}`,
			);
		}
	};

	fastify.post("/stripe", async (request, reply) => {
		const sig = request.headers["stripe-signature"] as string;
		const webhookSecret = fastify.config.STRIPE_WEBHOOK_SECRET;

		if (!sig) {
			fastify.log.error("❌ Signature Stripe manquante");
			return reply.status(400).send("Webhook Error: No signature");
		}

		let event: Stripe.Event;

		try {
			event = stripe.webhooks.constructEvent(
				request.body as Buffer,
				sig,
				webhookSecret,
			);
		} catch (err: any) {
			fastify.log.error(`❌ Webhook Signature Error: ${err.message}`);
			return reply.status(400).send(`Webhook Error: ${err.message}`);
		}

		try {
			switch (event.type) {
				case "customer.subscription.created":
				case "customer.subscription.updated": {
					const subscription = event.data.object as Stripe.Subscription;
					const userId = await getUserByCustomerId(subscription.customer);

					if (!userId) {
						fastify.log.warn(
							`⚠️ Customer Stripe ${subscription.customer} non trouvé`,
						);
						break;
					}

					if (subscription.status === "canceled" || subscription.cancel_at) {
						fastify.log.info(`📛 Subscription annulée pour ${userId}`);
						await updatePlanType(userId, "free");
						await deleteExcessProjects(userId);
						break;
					}

					const priceId = subscription.items.data[0]?.price.id;
					const planType = SUBSCRIPTION_PLANS.some(
						(p) => p.stripePriceId === priceId,
					)
						? "pro"
						: "free";

					await updatePlanType(userId, planType);
					break;
				}

				case "customer.subscription.deleted": {
					const subscription = event.data.object as Stripe.Subscription;
					const userId = await getUserByCustomerId(subscription.customer);

					if (!userId) {
						fastify.log.warn(
							`⚠️ Customer Stripe ${subscription.customer} non trouvé`,
						);
						break;
					}

					await updatePlanType(userId, "free");
					await deleteExcessProjects(userId);
					break;
				}

				default:
					fastify.log.info(`ℹ️ Événement Stripe reçu: ${event.type}`);
			}
		} catch (error) {
			fastify.log.error(`❌ Erreur webhook: ${error}`);
			return reply.status(500).send("DB Error");
		}

		return reply.status(200).send({ received: true });
	});
}
