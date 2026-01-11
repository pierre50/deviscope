import cors from "@fastify/cors";
import fastifyEnv from "@fastify/env";
import Fastify from "fastify";
import { apiRoutes } from "./routes/api";

const fastify = Fastify({ logger: true });

const schema = {
	type: "object",
	required: [
		"SUPABASE_URL",
		"SUPABASE_SERVICE_ROLE_KEY",
		"REPLICATE_API_TOKEN",
	],
	properties: {
		SUPABASE_URL: { type: "string" },
		SUPABASE_SERVICE_ROLE_KEY: { type: "string" },
		REPLICATE_API_TOKEN: { type: "string" },
	},
};

const options = {
	confKey: "config",
	schema,
	dotenv: true,
};

const start = async () => {
	try {
		await fastify.register(fastifyEnv, options);

		await fastify.register(cors, {
			origin: true,
			methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
			allowedHeaders: ["Content-Type", "Authorization"],
			credentials: true,
		});

		fastify.get("/health", async () => {
			return { status: "OK", timestamp: new Date().toISOString() };
		});
		fastify.register(apiRoutes, { prefix: "/api" });

		await fastify.listen({ port: 3002, host: "0.0.0.0" });

		console.log("🚀 API Deviscope lancée sur http://localhost:3002");
	} catch (err) {
		fastify.log.error(err);
		process.exit(1);
	}
};

start();
