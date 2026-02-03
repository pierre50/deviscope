import { SUBSCRIPTION_PLANS } from "@deviscope/shared";
import type { FastifyInstance } from "fastify";
import Stripe from "stripe";

export async function stripeWebhook(fastify: FastifyInstance) {
	const stripe = new Stripe(fastify.config.STRIPE_SECRET_KEY);

	fastify.addContentTypeParser(
		"application/json",
		{ parseAs: "buffer" },
		(req, body, done) => {
			done(null, body);
		},
	);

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

		switch (event.type) {
			// ✅ Abonnement créé ou mis à jour
			case "customer.subscription.created":
			case "customer.subscription.updated": {
				const subscription = event.data.object as Stripe.Subscription;
				const userId = subscription.metadata?.user_id;

				if (!userId) {
					fastify.log.warn(
						`⚠️ user_id manquant dans les métadonnées de l'abonnement ${subscription.id}`,
					);
					break;
				}

				try {
					// ✅ Récupérer le priceId et trouver le plan correspondant
					const priceId = subscription.items.data[0]?.price.id;

					const proPlan = SUBSCRIPTION_PLANS.find(
						(p) => p.stripePriceId === priceId,
					);

					const planType = proPlan ? "pro" : "free";

					// ✅ Mettre à jour le plan
					await fastify.supabase
						.from("profiles")
						.update({ plan_type: planType })
						.eq("id", userId);

					fastify.log.info(
						`✅ Utilisateur ${userId} upgradé vers le plan ${planType}`,
					);
				} catch (error) {
					fastify.log.error(
						`❌ Erreur lors de la mise à jour du plan : ${error}`,
					);
					return reply.status(500).send("DB Error");
				}
				break;
			}

			// ✅ Abonnement annulé
			case "customer.subscription.deleted": {
				const subscription = event.data.object as Stripe.Subscription;
				const userId = subscription.metadata?.user_id;

				if (!userId) {
					fastify.log.warn(
						`⚠️ user_id manquant dans les métadonnées de l'abonnement ${subscription.id}`,
					);
					break;
				}

				try {
					// ✅ Revenir à free
					await fastify.supabase
						.from("profiles")
						.update({ plan_type: "free" })
						.eq("id", userId);

					fastify.log.info(
						`✅ Utilisateur ${userId} est revenu au plan gratuit`,
					);
				} catch (error) {
					fastify.log.error(
						`❌ Erreur lors de la mise à jour du plan : ${error}`,
					);
					return reply.status(500).send("DB Error");
				}
				break;
			}

			default:
				fastify.log.info(`ℹ️ Événement Stripe reçu (non géré) : ${event.type}`);
		}

		return reply.status(200).send({ received: true });
	});
}
