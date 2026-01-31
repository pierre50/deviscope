import type { FastifyReply, FastifyRequest } from "fastify";
import type { ProjectService } from "@/services/project.service";

/**
 * Identifiants de l'utilisateur/session actuelle
 */
export interface RequestIdentifiers {
	userId: string | null;
	sessionId: string;
}

/**
 * Extrait les identifiants de la requête
 */
export function getIdentifiers(request: FastifyRequest): RequestIdentifiers {
	return {
		userId: (request.user as any)?.id || null,
		sessionId: request.sessionId,
	};
}

/**
 * Vérifie si un utilisateur/session possède un projet
 */
export function isProjectOwner(
	project: any,
	identifiers: RequestIdentifiers,
): boolean {
	return (
		(identifiers.userId && project.userId === identifiers.userId) ||
		(project.sessionId === identifiers.sessionId && !project.userId)
	);
}

/**
 * Guard pour vérifier la propriété d'un projet dans les routes
 * Automatise les vérifications répétitives
 *
 * @example
 * fastify.patch("/:id", async (request, reply) => {
 *   const { project, ...ids } = await guardProjectOwnership(
 *     request,
 *     reply,
 *     projectService,
 *     request.params.id
 *   );
 *   // project et identifiers sont garantis valides
 * });
 */
export async function guardProjectOwnership(
	request: FastifyRequest,
	reply: FastifyReply,
	projectService: ProjectService,
	projectId: string,
) {
	const identifiers = getIdentifiers(request);

	try {
		const project = await projectService.getById(projectId);

		if (!project) {
			throw reply.status(404).send({ error: "Projet non trouvé" });
		}

		if (!isProjectOwner(project, identifiers)) {
			throw reply.status(403).send({ error: "Accès non autorisé" });
		}

		return { project, ...identifiers };
	} catch (error: any) {
		// Si c'est déjà une réponse Fastify, la rejeter
		if (error.statusCode) throw error;
		throw error;
	}
}

/**
 * Guard pour les opérations sur les fichiers
 * Vérifie que l'utilisateur possède le projet et le fichier
 */
export async function guardFileOwnership(
	request: FastifyRequest,
	reply: FastifyReply,
	projectService: ProjectService,
	projectId: string,
	fileId: string,
) {
	const identifiers = getIdentifiers(request);

	try {
		const project = await projectService.getById(projectId);

		if (!project) {
			throw reply.status(404).send({ error: "Projet non trouvé" });
		}

		if (!isProjectOwner(project, identifiers)) {
			throw reply.status(403).send({ error: "Accès non autorisé" });
		}

		const file = await projectService.getFileById(projectId, fileId);

		if (!file) {
			throw reply.status(404).send({ error: "Fichier non trouvé" });
		}

		return { project, file, ...identifiers };
	} catch (error: any) {
		if (error.statusCode) throw error;
		throw error;
	}
}

/**
 * Guard pour les routes protégées (authentifiées seulement)
 * À utiliser pour les routes qui ne supportent PAS les utilisateurs anonymes
 */
export function guardAuthenticated(
	request: FastifyRequest,
	reply: FastifyReply,
) {
	const userId = (request.user as any)?.id;

	if (!userId) {
		throw reply.status(401).send({ error: "Non authentifié" });
	}

	return { userId };
}
