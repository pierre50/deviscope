import type { FastifyReply, FastifyRequest } from "fastify";
import { supabase } from "../lib/supabase";

export const authenticate = async (
	request: FastifyRequest,
	reply: FastifyReply,
) => {
	const authHeader = request.headers.authorization;

	if (!authHeader) {
		return reply.status(401).send({ error: "Token manquant" });
	}

	const token = authHeader.replace("Bearer ", "");
	const {
		data: { user },
		error,
	} = await supabase.client.auth.getUser(token);

	if (error || !user) {
		return reply.status(401).send({ error: "Session invalide" });
	}

	(request as any).user = user;
};
