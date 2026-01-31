/**
 * src/types/fastify.d.ts - OVERRIDE CORRECT DE @fastify/jwt
 */

interface EnvConfig {
	BACKEND_URL: string;
	FRONTEND_URL: string;
	SUPABASE_URL: string;
	SUPABASE_ANON_KEY: string;
	SUPABASE_SERVICE_ROLE_KEY: string;
	NODE_ENV: string;
	PORT: string;
	STRIPE_SECRET_KEY: string;
	STRIPE_WEBHOOK_SECRET: string;
	OPENAI_API_KEY: string;
	INSEE_API_KEY: string;
	REDIS_URL: string;
	RESEND_API_KEY: string;
}

/**
 * ✅ Type de l'utilisateur authentifié
 */
interface AuthUser {
	id: string;
	email: string;
	firstName?: string;
	lastName?: string;
	avatarUrl?: string;
	role: "admin" | "user" | "enterprise" | "guest";
	zipCode?: string;
	region?: string;
	country?: string;
	iat?: number;
	exp?: number;
}

// ✅ Override @fastify/jwt AVANT fastify
declare module "@fastify/jwt" {
	interface FastifyJWT {
		user: AuthUser;
	}
}

declare module "fastify" {
	interface FastifyInstance {
		/**
		 * Configuration d'environnement
		 */
		config: EnvConfig;
	}

	interface FastifyRequest {
		/**
		 * Session ID pour les utilisateurs anonymes
		 */
		sessionId: string;

		/**
		 * Configuration d'environnement
		 */
		config: EnvConfig;
	}
}

export type { EnvConfig, AuthUser };
