import type { FastifyInstance } from "fastify";
import Stripe from "stripe";
import { CreditsService } from "@/services/credits.service.js";

export async function stripeWebhook(fastify: FastifyInstance) {
	const stripe = new Stripe(fastify.config.STRIPE_SECRET_KEY);
	const creditsService = new CreditsService(fastify);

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
			case "checkout.session.completed": {
				const session = event.data.object as Stripe.Checkout.Session;

				const userId = session.metadata?.userId;
				const creditsToUnlock = parseInt(
					session.metadata?.creditsAmount || "0",
				);

				if (userId && creditsToUnlock > 0) {
					try {
						await creditsService.addCredits(
							userId,
							creditsToUnlock,
							`Achat Stripe (Session ID: ${session.id})`,
							"purchase",
						);
						fastify.log.info(
							`✅ ${creditsToUnlock} crédits ajoutés pour l'utilisateur ${userId}`,
						);
					} catch (error) {
						fastify.log.error(
							`❌ Erreur lors de l'ajout des crédits en DB : ${error}`,
						);
						return reply.status(500).send("DB Error");
					}
				} else {
					fastify.log.warn(
						`⚠️ Métadonnées manquantes ou invalides dans la session ${session.id}`,
					);
				}
				break;
			}

			case "invoice.paid": {
				break;
			}

			default:
				fastify.log.info(`ℹ️ Événement Stripe reçu (non géré) : ${event.type}`);
		}

		return reply.status(200).send({ received: true });
	});
}
