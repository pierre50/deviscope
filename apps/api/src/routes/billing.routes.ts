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

			const { priceId, isSubscription, creditsAmount } = request.body as {
				priceId: string;
				isSubscription: boolean;
				creditsAmount?: number;
			};

			const profile = await creditsService.getBalance(userId);

			const session = await stripe.checkout.sessions.create({
				customer_email: profile.stripeCustomerId ? undefined : userEmail,
				customer: profile.stripeCustomerId || undefined,
				line_items: [{ price: priceId, quantity: 1 }],
				mode: isSubscription ? "subscription" : "payment",
				success_url: `${fastify.config.FRONTEND_URL}/settings/pricing?success=true`,
				cancel_url: `${fastify.config.FRONTEND_URL}/settings/pricing?canceled=true`,
				metadata: {
					user_id: userId,
					price_id: priceId,
					credits_Amount: creditsAmount ? creditsAmount.toString() : "0",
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
