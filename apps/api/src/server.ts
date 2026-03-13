import "@/types/fastify";

import { MAX_FILES, MAX_SIZE_BYTES } from "@deviscope/shared";
import fastifyCookie from "@fastify/cookie";
import cors from "@fastify/cors";
import fastifyEnv from "@fastify/env";
import helmet from "@fastify/helmet";
import fastifyJwt from "@fastify/jwt";
import multipart from "@fastify/multipart";
import rateLimit from "@fastify/rate-limit";
import Fastify, {
	type FastifyInstance,
	type FastifyReply,
	type FastifyRequest,
} from "fastify";
import Redis from "ioredis";
import supabasePlugin from "@/plugins/supabase";
import { apiRoutes } from "@/routes/api";
import { cleanupOldJobs, initializeQueue } from "@/services/jobs/jobQueue";
import { DEFAULT_COOKIE_OPTIONS } from "./config/cookies";
import { sessionHook } from "./hooks/session";
import { setupAnalyzeWorker } from "./services/jobs/analyzeWorker";
import { stripeWebhook } from "./webhooks/stripe.webhook";

// ===== CONFIGURATION =====

const schema = {
	type: "object",
	required: [
		"SUPABASE_URL",
		"SUPABASE_SERVICE_ROLE_KEY",
		"BACKEND_URL",
		"FRONTEND_URL",
		"STRIPE_SECRET_KEY",
		"STRIPE_WEBHOOK_SECRET",
		"OPENAI_API_KEY",
		"INSEE_API_KEY",
		"REDIS_URL",
		"RESEND_API_KEY",
		"JWT_SECRET",
		"COOKIE_SECRET",
		"GOOGLE_CLIENT_ID",
		"GOOGLE_CLIENT_SECRET",
	],
	properties: {
		BACKEND_URL: { type: "string", default: "http://localhost:3002" },
		FRONTEND_URL: { type: "string", default: "http://localhost:3000" },
		SUPABASE_URL: { type: "string" },
		SUPABASE_SERVICE_ROLE_KEY: { type: "string" },
		NODE_ENV: {
			type: "string",
			enum: ["development", "production", "test"],
			default: "development",
		},
		PORT: { type: "string", default: "3002" },
		STRIPE_SECRET_KEY: { type: "string" },
		STRIPE_WEBHOOK_SECRET: { type: "string" },
		OPENAI_API_KEY: { type: "string" },
		INSEE_API_KEY: { type: "string" },
		REDIS_URL: { type: "string" },
		RESEND_API_KEY: { type: "string" },
		JWT_SECRET: { type: "string" },
		COOKIE_SECRET: { type: "string" },
		FAKE_DATA: { type: "string", default: "false" },
		GOOGLE_CLIENT_ID: { type: "string" },
		GOOGLE_CLIENT_SECRET: { type: "string" },
	},
};

const options = {
	confKey: "config",
	schema,
	dotenv: true,
};

// ===== CRÉATION DE L'INSTANCE =====

const fastify: FastifyInstance = Fastify({
	logger: true,
	bodyLimit: 1048576,
	trustProxy: true,
});

// ===== DÉMARRAGE =====

const start = async (): Promise<void> => {
	try {
		await fastify.register(fastifyEnv as any, options);

		const redis = new Redis(fastify.config.REDIS_URL, {
			maxRetriesPerRequest: null,
		});

		redis.on("error", (err) => {
			fastify.log.error(`Redis Error: ${err.message}`);
		});

		await fastify.register(supabasePlugin as any);

		await fastify.register(fastifyCookie as any, {
			secret: fastify.config.COOKIE_SECRET,
			parseOptions: DEFAULT_COOKIE_OPTIONS,
		});

		await fastify.register(helmet as any, {
			contentSecurityPolicy: {
				directives: {
					defaultSrc: ["'self'"],
					scriptSrc: ["'self'"],
					objectSrc: ["'none'"],
					frameAncestors: ["'none'"],
				},
			},
			referrerPolicy: {
				policy: "strict-origin-when-cross-origin",
			},
			hsts: {
				maxAge: 31536000, // 1 an
				includeSubDomains: true,
				preload: true,
			},
		});

		await fastify.register(rateLimit as any, {
			max: 100,
			timeWindow: "1 minute",
			allowList: ["/health"],
			redis,
			skipOnError: true,
		});

		await fastify.register(multipart as any, {
			limits: {
				fileSize: MAX_SIZE_BYTES,
				files: MAX_FILES,
			},
			onFile: async (fieldData: any) => {
				const allowedMimes = ["image/jpeg", "image/png", "application/pdf"];
				if (!allowedMimes.includes(fieldData.mimetype)) {
					throw new Error("Type de fichier non autorisé");
				}
			},
		});

		await fastify.register(cors as any, {
			origin:
				fastify.config.NODE_ENV === "production"
					? ["https://www.deviscope.fr", "https://deviscope.fr"]
					: true,
			methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
			allowedHeaders: ["Content-Type", "Authorization"],
			credentials: true,
		});

		await fastify.register(fastifyJwt as any, {
			secret: fastify.config.JWT_SECRET,
			sign: {
				expiresIn: "7d",
			},
		});

		// ===== GESTION DES ERREURS =====
		fastify.setErrorHandler(
			(error: any, request: FastifyRequest, reply: FastifyReply) => {
				fastify.log.error(error);

				if (error.code === "FST_REQ_FILE_TOO_LARGE") {
					return reply.status(413).send({
						error: "Payload Too Large",
						message: "Le fichier est trop volumineux (max 10Mo)",
					});
				}

				const statusCode = error.statusCode || 500;
				reply.status(statusCode).send({
					error: statusCode === 500 ? "Internal Server Error" : error.name,
					message: statusCode === 500 ? "Erreur serveur" : error.message,
				});
			},
		);

		// ===== ROUTES =====

		// Health check
		fastify.get("/health", async () => ({
			status: "OK",
			timestamp: new Date().toISOString(),
		}));

		// API routes
		fastify.addHook("preHandler", sessionHook);
		await fastify.register(stripeWebhook, { prefix: "/api/webhooks" });
		await fastify.register(apiRoutes, { prefix: "/api" });

		// ===== JOBS & WORKERS =====

		// Initialiser la file d'attente
		initializeQueue(fastify);

		// Démarrer le worker d'analyse
		try {
			await setupAnalyzeWorker(fastify);
			console.log("✅ Job worker started");
		} catch (err) {
			fastify.log.warn(
				{ err },
				"⚠️ Job worker failed to start (Redis unavailable?)",
			);
		}

		// Nettoyer les anciens jobs (toutes les heures)
		setInterval(
			() => {
				cleanupOldJobs(7).catch((err) =>
					fastify.log.warn("Cleanup jobs failed:", err),
				);
			},
			60 * 60 * 1000,
		);

		// ===== DÉMARRAGE =====

		const port = Number(fastify.config.PORT) || 3002;
		await fastify.listen({ port, host: "0.0.0.0" });

		console.log(`🚀 API Deviscope lancée sur le port ${port}`);
		console.log(`   📍 Backend: ${fastify.config.BACKEND_URL}`);
		console.log(`   🌐 Frontend: ${fastify.config.FRONTEND_URL}`);
		console.log(`   🔒 Environment: ${fastify.config.NODE_ENV}`);
	} catch (err) {
		fastify.log.error(err);
		process.exit(1);
	}
};

start();
