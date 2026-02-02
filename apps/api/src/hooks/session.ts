import { STORAGE_KEYS } from "@deviscope/shared";
import { randomUUID } from "crypto";
import type { FastifyReply, FastifyRequest } from "fastify";
import { DEFAULT_COOKIE_OPTIONS } from "@/config/cookies";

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
	let sessionId = request.cookies[STORAGE_KEYS.SESSION_ID];

	if (!sessionId) {
		sessionId = randomUUID();
		reply.setCookie(STORAGE_KEYS.SESSION_ID, sessionId, DEFAULT_COOKIE_OPTIONS);
	}

	// ✅ Ajoute à la request pour utilisation dans les routes
	request.sessionId = sessionId;
}
