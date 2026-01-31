import type { FastifyInstance } from "fastify";
import Stripe from "stripe";
import { z } from "zod";
import { CreditsService } from "@/services/credits.service.js";

/**
 * Schémas de validation
 */
const checkoutSchema = z.object({
	priceId: z.string().min(1, "Price ID requis"),
	isSubscription: z.boolean(),
	creditsAmount: z.number().int().positive().optional(),
});

type CheckoutInput = z.infer<typeof checkoutSchema>;

export async function billingRoutes(fastify: FastifyInstance) {
	const stripe = new Stripe(fastify.config.STRIPE_SECRET_KEY);
	const creditsService = new CreditsService(fastify);

	/**
	 * GET /credits/balance - Récupérer le solde de crédits
	 * ✅ Authentification requise
	 */
	fastify.get("/credits/balance", async (request, reply) => {
		try {
			const userId = request.user?.id;

			if (!userId) {
				return reply.status(401).send({ message: "Non authentifié" });
			}

			const balance = await creditsService.getBalance(userId);

			return reply.status(200).send({
				success: true,
				data: balance,
			});
		} catch (error: any) {
			fastify.log.error(error);
			return reply.status(500).send({
				success: false,
				message: "Erreur lors de la récupération du solde",
			});
		}
	});

	/**
	 * GET /credits/history - Récupérer l'historique des crédits
	 * ✅ Authentification requise
	 */
	fastify.get("/credits/history", async (request, reply) => {
		try {
			const userId = request.user?.id;

			if (!userId) {
				return reply.status(401).send({ message: "Non authentifié" });
			}

			const history = await creditsService.getHistory(userId);

			return reply.status(200).send({
				success: true,
				data: history,
			});
		} catch (error: any) {
			fastify.log.error(error);
			return reply.status(500).send({
				success: false,
				message: "Erreur lors de la récupération de l'historique",
			});
		}
	});

	/**
	 * POST /create-checkout - Créer une session de paiement Stripe
	 * ✅ Authentification requise
	 * ✅ Validation Zod
	 */
	fastify.post<{ Body: CheckoutInput }>(
		"/create-checkout",
		async (request, reply) => {
			// ✅ Vérifier l'authentification
			const userId = request.user?.id;
			const userEmail = request.user?.email;

			if (!userId || !userEmail) {
				return reply.status(401).send({
					success: false,
					message: "Non authentifié",
				});
			}

			// ✅ Valider les données
			const validation = checkoutSchema.safeParse(request.body);

			if (!validation.success) {
				return reply.status(400).send({
					success: false,
					message: "Erreur de validation",
					errors: validation.error.flatten().fieldErrors,
				});
			}

			try {
				const { priceId, isSubscription, creditsAmount } = validation.data;

				const profile = await creditsService.getBalance(userId);

				// ✅ Créer la session Stripe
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
						credits_amount: creditsAmount?.toString() || "0",
					},
				});

				return reply.status(201).send({
					success: true,
					data: { url: session.url },
				});
			} catch (error: any) {
				fastify.log.error(error);

				// ✅ Gérer les erreurs Stripe spécifiques
				if (error.type === "StripeInvalidRequestError") {
					return reply.status(400).send({
						success: false,
						message: "Paramètres Stripe invalides",
					});
				}

				return reply.status(500).send({
					success: false,
					message: "Erreur lors de la création de la session de paiement",
				});
			}
		},
	);

	/**
	 * POST /create-portal - Créer une session de portail client Stripe
	 * ✅ Authentification requise
	 */
	fastify.post("/create-portal", async (request, reply) => {
		try {
			const userId = request.user?.id;

			if (!userId) {
				return reply.status(401).send({
					success: false,
					message: "Non authentifié",
				});
			}

			const profile = await creditsService.getBalance(userId);

			if (!profile.stripeCustomerId) {
				return reply.status(400).send({
					success: false,
					message: "Aucun compte client Stripe configuré",
				});
			}

			// ✅ Créer la session du portail
			const session = await stripe.billingPortal.sessions.create({
				customer: profile.stripeCustomerId,
				return_url: `${fastify.config.FRONTEND_URL}/settings/pricing`,
			});

			return reply.status(201).send({
				success: true,
				data: { url: session.url },
			});
		} catch (error: any) {
			fastify.log.error(error);

			if (error.type === "StripeInvalidRequestError") {
				return reply.status(400).send({
					success: false,
					message: "Erreur Stripe: client invalide",
				});
			}

			return reply.status(500).send({
				success: false,
				message: "Erreur lors de la création du portail de facturation",
			});
		}
	});
}
