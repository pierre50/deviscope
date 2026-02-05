import {
	FREE_PLAN,
	SUBSCRIPTION_PLANS,
	validateProjectFile,
} from "@deviscope/shared";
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

/**
 * Guard pour vérifier si l'utilisateur a atteint sa limite de projets
 * basé sur son plan (Free ou Pro)
 */
export async function guardProjectLimit(
	request: FastifyRequest,
	reply: FastifyReply,
	projectService: any,
	profileService: any,
) {
	const identifiers = getIdentifiers(request);

	// 1. Gestion des anonymes : Max 1 projet par session
	if (!identifiers.userId) {
		const sessionCount = await projectService.countBySession(
			identifiers.sessionId,
		);

		if (sessionCount >= 1) {
			throw reply.status(403).send({
				error: "Veuillez créer un compte pour gérer plusieurs projets.",
				code: "AUTH_REQUIRED",
				limitReached: true,
			});
		}
		return identifiers;
	}

	// 2. Récupérer le profil pour identifier le plan (Utilisateurs connectés)
	const profile = await profileService.getByUserId(identifiers.userId);
	const userPlanId = profile?.planType || "free";

	const planConfig =
		userPlanId === "pro"
			? SUBSCRIPTION_PLANS.find((p) => p.id === "pro")
			: FREE_PLAN;

	const maxProjects = planConfig?.limits.maxProjects ?? 5;

	// 3. Vérification de la limite pour les plans non-illimités
	if (maxProjects !== -1) {
		const currentCount = await projectService.countByUserId(identifiers.userId);

		if (currentCount >= maxProjects) {
			throw reply.status(403).send({
				error: `Limite de ${maxProjects} projets atteinte.`,
				code: "LIMIT_REACHED",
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
	projectService: any,
	profileService: any,
	projectId: string,
) {
	const identifiers = getIdentifiers(request);

	// 1. On récupère le plan (si pas d'user, on considère "free" par défaut)
	let maxAnalyses = FREE_PLAN.limits.maxAnalysesPerProject;

	if (identifiers.userId) {
		const profile = await profileService.getByUserId(identifiers.userId);
		const userPlanId = profile?.planType || "free";
		const planConfig =
			userPlanId === "pro"
				? SUBSCRIPTION_PLANS.find((p) => p.id === "pro")
				: FREE_PLAN;

		maxAnalyses = planConfig?.limits.maxAnalysesPerProject ?? 10;
	}

	// 2. Si maxAnalyses est -1, c'est illimité (Plan Pro)
	if (maxAnalyses === -1) return identifiers;

	// 3. Compter les analyses existantes du projet (hors comparaisons)
	const currentAnalysisCount = await projectService.countAnalysesByProjectId(
		projectId,
		{
			excludeTypes: ["comparison"],
		},
	);

	if (currentAnalysisCount >= maxAnalyses) {
		throw reply.status(403).send({
			error: `Limite de ${maxAnalyses} analyses par projet atteinte.`,
			code: "ANALYSIS_LIMIT_REACHED",
			limitReached: true,
		});
	}

	return identifiers;
}

export async function guardProjectFileQuota(
	request: FastifyRequest,
	reply: FastifyReply,
	projectService: any,
	profileService: any,
	projectId: string,
	fileInfo: { name: string; size: number; type: string },
	activeGroupId: string | null,
) {
	const identifiers = getIdentifiers(request);

	// 1. Récupérer le plan pour extraire les planLimits
	let plan = FREE_PLAN;
	if (identifiers.userId) {
		const profile = await profileService.getByUserId(identifiers.userId);
		if (profile?.planType === "pro") {
			plan = SUBSCRIPTION_PLANS.find((p) => p.id === "pro") || FREE_PLAN;
		}
	}

	// 2. Récupérer les fichiers existants du projet
	// Note : On ne récupère que le nécessaire (id, name, size, groupId) pour la validation
	const existingFiles = await projectService.getFilesByProjectId(projectId);

	// 3. Utiliser ta fonction de validation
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
