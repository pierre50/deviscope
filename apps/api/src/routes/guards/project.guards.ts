import {
	FREE_PLAN,
	type Project,
	SUBSCRIPTION_PLANS,
	validateProjectFile,
} from "@deviscope/shared";
import type { FastifyReply, FastifyRequest } from "fastify";
import type { ProfileService } from "@/services/profile.service";
import type { ProjectService } from "@/services/project";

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
	project: Project,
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
		const project = await projectService.core.getById(projectId);

		if (!project) {
			throw reply.status(404).send({ error: "Projet non trouvé" });
		}

		if (!isProjectOwner(project, identifiers)) {
			throw reply.status(403).send({ error: "Accès non autorisé" });
		}

		return { project, ...identifiers };
	} catch (error: any) {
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
		const project = await projectService.core.getById(projectId);

		if (!project) {
			throw reply.status(404).send({ error: "Projet non trouvé" });
		}

		if (!isProjectOwner(project, identifiers)) {
			throw reply.status(403).send({ error: "Accès non autorisé" });
		}

		const file = await projectService.files.getFileById(projectId, fileId);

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

/**
 * Guard pour vérifier si l'utilisateur a atteint sa limite de projets
 * basé sur son plan (Free ou Pro)
 */
export async function guardProjectLimit(
	request: FastifyRequest,
	reply: FastifyReply,
	projectService: ProjectService,
) {
	const identifiers = getIdentifiers(request);

	if (!identifiers.userId) {
		const sessionCount = await projectService.core.countBySession(
			identifiers.sessionId,
		);

		if (sessionCount >= 1) {
			throw reply.status(403).send({
				error: "Veuillez créer un compte pour continuer.",
				code: "AUTH_REQUIRED",
				limitReached: true,
			});
		}
	}

	return identifiers;
}

/**
 * Guard pour vérifier si l'utilisateur a atteint sa limite d'analyses sur un projet
 * Ignore les types "comparison" qui ne comptent pas dans la limite.
 */
export async function guardAnalysisLimit(
	request: FastifyRequest,
	reply: FastifyReply,
	profileService: ProfileService,
) {
	const identifiers = getIdentifiers(request);

	if (!identifiers.userId) return identifiers;

	const profile = await profileService.getByUserId(identifiers.userId);

	if (profile?.planType === "pro") return identifiers;

	if ((profile?.analysesRemaining ?? 0) <= 0) {
		throw reply.status(403).send({
			error: "Vous avez atteint votre limite de 3 analyses.",
			code: "ANALYSIS_LIMIT_REACHED",
			limitReached: true,
		});
	}

	return identifiers;
}

export async function guardProjectFileQuota(
	request: FastifyRequest,
	reply: FastifyReply,
	projectService: ProjectService,
	profileService: ProfileService,
	projectId: string,
	fileInfo: { name: string; size: number; type: string },
	activeGroupId: string | null,
) {
	const identifiers = getIdentifiers(request);

	let plan = FREE_PLAN;
	if (identifiers.userId) {
		const profile = await profileService.getByUserId(identifiers.userId);
		if (profile?.planType === "pro") {
			plan = SUBSCRIPTION_PLANS.find((p) => p.id === "pro") || FREE_PLAN;
		}
	}

	const existingFiles =
		await projectService.files.getFilesByProjectId(projectId);

	const validation = validateProjectFile(fileInfo, existingFiles, {
		activeGroupId,
		planLimits: plan.limits,
		allowedMode: "all",
	});

	if (!validation.isValid) {
		throw reply.status(403).send({
			error: validation.error,
			code: "FILE_QUOTA_EXCEEDED",
		});
	}

	return { plan, existingFiles };
}
