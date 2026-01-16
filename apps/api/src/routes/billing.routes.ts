import type { FastifyInstance } from "fastify";
import Stripe from "stripe";
import { CreditsService } from "@/services/credits.service.js";

export async function billingRoutes(fastify: FastifyInstance) {
	const stripe = new Stripe(fastify.config.STRIPE_SECRET_KEY);
	const creditsService = new CreditsService(fastify);

	fastify.get("/credits/balance", async (request, reply) => {
		try {
			const userId = (request.user as any).id;
			const balance = await creditsService.getBalance(userId);
			return reply.send(balance);
		} catch (error) {
			return reply.status(500).send({ message: "Erreur récupération solde" });
		}
	});

	fastify.get("/credits/history", async (request, reply) => {
		try {
			const userId = (request.user as any).id;
			const history = await creditsService.getHistory(userId);
			return reply.send(history);
		} catch (error) {
			return reply
				.status(500)
				.send({ message: "Erreur récupération historique" });
		}
	});

	fastify.post("/create-checkout", async (request, reply) => {
		try {
			const userId = (request.user as any).id;
			const userEmail = (request.user as any).email;

			const { price_id, is_subscription, credits_amount } = request.body as {
				price_id: string;
				is_subscription: boolean;
				credits_amount?: number;
			};

			const profile = await creditsService.getBalance(userId);

			const session = await stripe.checkout.sessions.create({
				customer_email: profile.stripeCustomerId ? undefined : userEmail,
				customer: profile.stripeCustomerId || undefined,
				line_items: [{ price: price_id, quantity: 1 }],
				mode: is_subscription ? "subscription" : "payment",
				success_url: `${fastify.config.FRONTEND_URL}/settings/pricing?success=true`,
				cancel_url: `${fastify.config.FRONTEND_URL}/settings/pricing?canceled=true`,
				metadata: {
					user_id: userId,
					price_id: price_id,
					credits_Amount: credits_amount ? credits_amount.toString() : "0",
				},
			});

			return { data: { url: session.url } };
		} catch (error) {
			fastify.log.error(error);
			return reply
				.status(500)
				.send({ message: "Erreur lors de la création de la session Stripe" });
		}
	});

	fastify.post("/create-portal", async (request, reply) => {
		try {
			const userId = (request.user as any).id;
			const profile = await creditsService.getBalance(userId);

			if (!profile.stripeCustomerId) {
				return reply
					.status(400)
					.send({ message: "Aucun compte client Stripe trouvé." });
			}

			const session = await stripe.billingPortal.sessions.create({
				customer: profile.stripeCustomerId,
				return_url: `${process.env.FRONTEND_URL}/settings/pricing`,
			});

			return { data: { url: session.url } };
		} catch (error) {
			return reply.status(500).send({ message: "Erreur portail Stripe" });
		}
	});
}
