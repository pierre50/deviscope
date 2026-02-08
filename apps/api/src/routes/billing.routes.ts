import type { FastifyInstance } from "fastify";
import Stripe from "stripe";
import { z } from "zod";
import { BillingService } from "@/services/billing.service";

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
	const billingService = new BillingService(fastify);

	/**
	 * GET /history - Récupérer l'historique des factures
	 */
	fastify.get("/history", async (request, reply) => {
		try {
			const userId = request.user?.id;

			if (!userId) {
				return reply.status(401).send({ message: "Non authentifié" });
			}

			const profile = await billingService.getProfile(userId);

			if (!profile.stripeCustomerId) {
				return reply.status(200).send({
					success: true,
					data: [],
				});
			}

			const invoices = await billingService.getInvoiceHistory(
				profile.stripeCustomerId,
			);

			return reply.status(200).send({
				success: true,
				data: invoices,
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
	 */
	fastify.post<{ Body: CheckoutInput }>(
		"/create-checkout",
		async (request, reply) => {
			const userId = request.user?.id;
			const userEmail = request.user?.email;

			if (!userId || !userEmail) {
				return reply.status(401).send({
					success: false,
					message: "Non authentifié",
				});
			}

			const validation = checkoutSchema.safeParse(request.body);

			if (!validation.success) {
				return reply.status(400).send({
					success: false,
					message: "Erreur de validation",
					errors: validation.error.flatten().fieldErrors,
				});
			}

			try {
				const { priceId } = validation.data;
				const profile = await billingService.getProfile(userId);

				// ✅ CONTRÔLE : Si déjà un Customer ID, l'utiliser
				let customerId = profile.stripeCustomerId;

				if (!customerId) {
					// Créer un nouveau Customer Stripe
					const customer = await stripe.customers.create({
						email: userEmail,
						metadata: {
							user_id: userId,
						},
					});
					customerId = customer.id;
				}

				const session = await stripe.checkout.sessions.create({
					customer: customerId,
					line_items: [{ price: priceId, quantity: 1 }],
					mode: "subscription",
					allow_promotion_codes: true,
					success_url: `${fastify.config.FRONTEND_URL}/settings/pricing?success=true`,
					cancel_url: `${fastify.config.FRONTEND_URL}/settings/pricing?canceled=true`,
					metadata: {
						user_id: userId,
					},
					subscription_data: {
						metadata: {
							user_id: userId,
						},
					},
				});

				// ✅ Sauvegarder le Customer ID
				if (!profile.stripeCustomerId) {
					await fastify.supabase
						.from("profiles")
						.update({ stripe_customer_id: customerId })
						.eq("id", userId);

					fastify.log.info(
						`✅ Customer Stripe ${customerId} créé pour ${userId}`,
					);
				}

				return reply.status(201).send({
					success: true,
					data: { url: session.url },
				});
			} catch (error: any) {
				fastify.log.error(error);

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

			const profile = await billingService.getProfile(userId);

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
