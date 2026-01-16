import cors from "@fastify/cors";
import fastifyEnv from "@fastify/env";
import helmet from "@fastify/helmet";
import multipart from "@fastify/multipart";
import rateLimit from "@fastify/rate-limit";
import camelcaseKeys from "camelcase-keys";
import Fastify, {
	type FastifyInstance,
	type FastifyReply,
	type FastifyRequest,
} from "fastify";
import snakecaseKeys from "snakecase-keys";
import supabasePlugin from "@/plugins/supabase";
import { apiRoutes } from "@/routes/api";
import { stripeWebhook } from "./webhooks/stripe.webhook";

declare module "fastify" {
	interface FastifyRequest {
		user: {
			id: string;
			email: string;
			firstName?: string;
			lastName?: string;
			avatarUrl?: string;
			role: "admin" | "user" | "enterprise" | "guest";
			zipCode?: string;
			region?: string;
			country?: string;
		};
	}
}

interface EnvConfig {
	BACKEND_URL: string;
	FRONTEND_URL: string;
	SUPABASE_URL: string;
	SUPABASE_ANON_KEY: string;
	SUPABASE_SERVICE_ROLE_KEY: string;
	REPLICATE_API_TOKEN: string;
	NODE_ENV: string;
	PORT: string;
	STRIPE_SECRET_KEY: string;
	STRIPE_WEBHOOK_SECRET: string;
}

declare module "fastify" {
	interface FastifyInstance {
		config: EnvConfig;
	}
}

const fastify: FastifyInstance = Fastify({
	logger: true,
	bodyLimit: 1048576,
});

const schema = {
	type: "object",
	required: [
		"SUPABASE_URL",
		"SUPABASE_ANON_KEY",
		"SUPABASE_SERVICE_ROLE_KEY",
		"REPLICATE_API_TOKEN",
		"BACKEND_URL",
		"FRONTEND_URL",
		"STRIPE_SECRET_KEY",
		"STRIPE_WEBHOOK_SECRET",
	],
	properties: {
		BACKEND_URL: { type: "string", default: "http://localhost:3002" },
		FRONTEND_URL: { type: "string", default: "http://localhost:3000" },
		SUPABASE_URL: { type: "string" },
		SUPABASE_ANON_KEY: { type: "string" },
		SUPABASE_SERVICE_ROLE_KEY: { type: "string" },
		REPLICATE_API_TOKEN: { type: "string" },
		NODE_ENV: {
			type: "string",
			enum: ["development", "production", "test"],
			default: "development",
		},
		PORT: { type: "string", default: "3002" },
		STRIPE_SECRET_KEY: { type: "string" },
		STRIPE_WEBHOOK_SECRET: { type: "string" },
	},
};

const options = {
	confKey: "config",
	schema,
	dotenv: true,
};

const start = async (): Promise<void> => {
	try {
		await fastify.register(fastifyEnv, options);

		await fastify.register(supabasePlugin);

		await fastify.register(helmet, {
			contentSecurityPolicy: false,
		});

		await fastify.register(rateLimit, {
			max: 100,
			timeWindow: "1 minute",
		});

		await fastify.register(multipart, {
			limits: {
				fieldNameSize: 100,
				fieldSize: 1000000,
				fields: 10,
				fileSize: 10485760,
				files: 1,
			},
		});

		await fastify.register(cors, {
			origin:
				fastify.config.NODE_ENV === "production"
					? ["https://www.deviscope.fr", "https://deviscope.fr"]
					: true,
			methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
			allowedHeaders: ["Content-Type", "Authorization"],
			credentials: true,
		});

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

		const TECHNICAL_ID_REGEX = /^[A-Z0-9_]+$/;

		fastify.addHook("preSerialization", async (request, reply, payload) => {
			if (payload && typeof payload === "object") {
				return camelcaseKeys(payload as object, {
					deep: true,
					exclude: [TECHNICAL_ID_REGEX],
				});
			}
			return payload;
		});

		fastify.addHook("preHandler", async (request) => {
			if (request.body && typeof request.body === "object") {
				request.body = snakecaseKeys(request.body as any, {
					deep: true,
					exclude: [TECHNICAL_ID_REGEX],
				});
			}
		});

		fastify.get("/health", async () => ({
			status: "OK",
			timestamp: new Date().toISOString(),
		}));

		await fastify.register(stripeWebhook, { prefix: "/api/webhooks" });

		await fastify.register(apiRoutes, { prefix: "/api" });

		const port = Number(fastify.config.PORT) || 3002;
		await fastify.listen({ port, host: "0.0.0.0" });

		console.log(`🚀 API Deviscope lancée sur le port ${port}`);
	} catch (err) {
		fastify.log.error(err);
		process.exit(1);
	}
};

start();
