import { randomUUID } from "crypto";
import type { FastifyReply, FastifyRequest } from "fastify";
import { DEFAULT_COOKIE_OPTIONS } from "@/config/cookies";

export const SESSION_COOKIE_NAME = "session_id";
const SESSION_COOKIE_MAX_AGE = 7 * 24 * 60 * 60; // 7 days

/**
 * Hook pour gérer les sessions anonymes/authentifiées
 *
 * ✅ Prérequis: @fastify/cookie doit être enregistré dans main.ts:
 * ```typescript
 * await fastify.register(require("@fastify/cookie"));
 * ```
 */
export async function sessionHook(
	request: FastifyRequest,
	reply: FastifyReply,
) {
	// ✅ Récupère ou crée une sessionId
	let sessionId = request.cookies[SESSION_COOKIE_NAME];

	if (!sessionId) {
		sessionId = randomUUID();
		reply.setCookie(SESSION_COOKIE_NAME, sessionId, DEFAULT_COOKIE_OPTIONS);
	}

	// ✅ Ajoute à la request pour utilisation dans les routes
	request.sessionId = sessionId;
}
