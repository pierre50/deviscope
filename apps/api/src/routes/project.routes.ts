import type {
	AnalyseProjectBody,
	CreateProjectBody,
	UpdateProjectBody,
} from "@deviscope/shared";
import type { FastifyInstance } from "fastify";
import {
	getIdentifiers,
	guardAnalysisLimit,
	guardAuthenticated,
	guardFileOwnership,
	guardProjectFileQuota,
	guardProjectLimit,
	guardProjectOwnership,
} from "@/routes/guards/project.guards";
import { getJobStatus } from "@/services/jobs/jobQueue";
import { ProfileService } from "@/services/profile.service";
import { ProjectService } from "@/services/project.service";

//import { ScraperService } from "@/services/scraper.service";

export async function projectRoutes(fastify: FastifyInstance) {
	const projectService = new ProjectService(fastify);
	const profileService = new ProfileService(fastify);
	//const scraperService = new ScraperService(fastify);

	// ===== Routes publiques (pas d'authentification requise) =====

	/**
	 * POST / - Créer un nouveau projet
	 * ✅ Disponible hors ligne (anonyme ou authentifié)
	 */
	fastify.post<{ Body: CreateProjectBody }>("/", async (request, reply) => {
		const identifiers = getIdentifiers(request);

		if (!identifiers.userId && identifiers.sessionId) {
			try {
				await projectService.deleteSessionProjects(identifiers.sessionId);
			} catch (err) {
				request.server.log.warn(err, "Failed to cleanup old session projects:");
			}
		}

		await guardProjectLimit(request, reply, projectService, profileService);

		try {
			const newProject = await projectService.create({
				name: request.body.name,
				category: request.body.category,
				chatState: request.body.chatState,
				userId: identifiers.userId,
				sessionId: identifiers.sessionId,
			});

			return reply.status(201).send({ data: newProject });
		} catch (error: any) {
			return reply.status(500).send({ error: error.message });
		}
	});

	/**
	 * GET /:id - Récupérer un projet
	 * ✅ Disponible hors ligne (vérification propriété)
	 */
	fastify.get<{ Params: { id: string } }>("/:id", async (request, reply) => {
		try {
			const { project } = await guardProjectOwnership(
				request,
				reply,
				projectService,
				request.params.id,
			);
			return { data: project };
		} catch (error: any) {
			if (error.statusCode) {
				return error;
			}
			return reply.status(500).send({ error: error.message });
		}
	});

	/**
	 * PATCH /:id - Mettre à jour un projet
	 * ✅ Disponible hors ligne
	 */
	fastify.patch<{ Params: { id: string }; Body: UpdateProjectBody }>(
		"/:id",
		async (request, reply) => {
			try {
				const { project, userId, sessionId } = await guardProjectOwnership(
					request,
					reply,
					projectService,
					request.params.id,
				);

				const updatedProject = await projectService.update(
					project.id,
					userId,
					sessionId,
					{
						category: request.body.category,
						name: request.body.name,
						chatState: request.body.chatState,
						status: request.body.status,
					},
				);

				return { data: updatedProject };
			} catch (error: any) {
				if (error.statusCode) {
					return error;
				}
				return reply.status(403).send({
					error: "Action non autorisée sur ce projet",
				});
			}
		},
	);

	/**
	 * POST /:id/upload - Uploader un fichier
	 * ✅ Disponible hors ligne
	 */
	fastify.post<{ Params: { id: string } }>(
		"/:id/upload",
		async (request, reply) => {
			const data = await request.file();

			if (!data) {
				return reply.status(400).send({ error: "Aucun fichier détecté" });
			}

			const projectId = request.params.id;
			const groupId = (data.fields?.groupId as any)?.value || null;

			try {
				const { project, userId, sessionId } = await guardProjectOwnership(
					request,
					reply,
					projectService,
					projectId,
				);

				await guardProjectFileQuota(
					request,
					reply,
					projectService,
					profileService,
					projectId,
					{
						name: data.filename,
						size: data.file.bytesRead,
						type: data.mimetype,
					},
					groupId,
				);

				const buffer = await data.toBuffer();

				const fileObject = await projectService.uploadProjectFile(
					project,
					userId,
					sessionId,
					buffer,
					data.filename,
					data.mimetype,
					buffer.length,
					fastify.config.BACKEND_URL,
					groupId,
				);

				return { data: { file: fileObject } };
			} catch (error: any) {
				if (error.statusCode) {
					return error;
				}
				request.log.error(error);
				const statusCode = error.statusCode || 500;
				return reply.status(statusCode).send({
					error: error.message || "Erreur lors de l'upload",
				});
			}
		},
	);

	fastify.post<{ Body: { projectId: string } }>(
		"/migrate-from-session",
		async (request, reply) => {
			await guardProjectLimit(request, reply, projectService, profileService);

			if (!request.user?.id) {
				return reply.status(401).send({ message: "Non authentifié" });
			}

			const { projectId } = request.body;
			const sessionId = request.cookies.session_id;

			if (!sessionId) {
				return reply.status(401).send({ message: "Session ID requis" });
			}

			try {
				const updatedProject = await projectService.migrateSessionToUser(
					sessionId,
					request.user.id,
					projectId,
				);

				return reply.status(200).send({
					success: true,
					data: updatedProject,
				});
			} catch (error: any) {
				fastify.log.error(error);
				return reply.status(400).send({
					message: "Erreur lors de la migration",
				});
			}
		},
	);

	/**
	 * DELETE /:id/documents/:fileId - Supprimer un fichier
	 * ✅ Disponible hors ligne
	 * */

	fastify.delete("/:id/documents/:fileId", async (request, reply) => {
		const { id: projectId, fileId } = request.params as {
			id: string;
			fileId: string;
		};

		try {
			const { project, userId, sessionId } = await guardFileOwnership(
				request,
				reply,
				projectService,
				projectId,
				fileId,
			);

			await projectService.deleteProjectFile(
				project.id,
				fileId,
				userId,
				sessionId,
			);

			return {
				data: {
					success: true,
					message: "Fichier supprimé avec succès",
				},
			};
		} catch (error: any) {
			if (error.statusCode) {
				return error;
			}
			request.log.error(error);
			const statusCode = error.statusCode || 500;
			return reply.status(statusCode).send({
				error: error.message || "Erreur lors de la suppression",
			});
		}
	});

	/**
	 * GET /:projectId/files/:fileId/view - Visualiser/télécharger un fichier
	 * ✅ Disponible hors ligne
	 */
	fastify.get("/:projectId/files/:fileId/view", async (request, reply) => {
		const { projectId, fileId } = request.params as {
			projectId: string;
			fileId: string;
		};

		try {
			const { project } = await guardFileOwnership(
				request,
				reply,
				projectService,
				projectId,
				fileId,
			);

			const { buffer, mimeType } = await projectService.getFileStream(
				project.id,
				fileId,
			);

			return reply
				.type(mimeType)
				.header("Cache-Control", "public, max-age=3600")
				.send(buffer);
		} catch (error: any) {
			if (error.statusCode) {
				return error;
			}
			request.log.error(error);
			return reply.status(403).send({ error: "Accès refusé" });
		}
	});

	// ===== Routes authentifiées uniquement =====

	/**
	 * GET / - Lister les projets de l'utilisateur
	 * ❌ Non disponible hors ligne (nécessite authentication)
	 */
	fastify.get("/", async (request, reply) => {
		try {
			const { userId } = guardAuthenticated(request, reply);
			const projects = await projectService.getAll(userId);
			return { data: projects };
		} catch (error: any) {
			if (error.statusCode) {
				return error;
			}
			return reply.status(500).send({ error: error.message });
		}
	});

	/**
	 * POST /:id/analyze - Analyser un projet
	 * ❌ Non disponible hors ligne (job queue nécessite backend)
	 */
	/**
	 * POST /:id/analyze - Analyser un projet
	 */
	fastify.post<{ Params: { id: string }; Body: AnalyseProjectBody }>(
		"/:id/analyze",
		async (request, reply) => {
			const projectId = request.params.id;

			try {
				// 1. Vérifier que l'utilisateur est connecté
				const { userId } = guardAuthenticated(request, reply);

				// 2. Vérifier que le projet appartient bien à cet utilisateur
				await guardProjectOwnership(request, reply, projectService, projectId);

				// 3. Vérifier la limite d'analyses (quota du plan)
				// On passe profileService (ou userService) pour checker le plan Pro/Free
				await guardAnalysisLimit(
					request,
					reply,
					projectService,
					profileService,
					projectId,
				);

				// 4. Lancer l'analyse via la queue
				const job = await projectService.analyzeViaQueue(
					projectId,
					userId,
					request.body,
				);

				// 202 Accepted : Le traitement a commencé en arrière-plan
				return reply.status(202).send({ data: job });
			} catch (error: any) {
				// Si une erreur a été jetée par un Guard (401, 403, 404), on la renvoie telle quelle
				if (error.statusCode) {
					return error;
				}
				return reply.status(500).send({ error: error.message });
			}
		},
	);

	/**
	 * GET /:id/analyze/:jobId - Récupérer le statut d'une analyse
	 * ❌ Non disponible hors ligne
	 */
	fastify.get<{ Params: { id: string; jobId: string } }>(
		"/:id/analyze/:jobId",
		async (request, reply) => {
			const { jobId } = request.params;

			try {
				const status = await getJobStatus(jobId);

				const base = {
					jobId: status.jobId,
					progress: status.progress,
				};

				if (status.status === "completed") {
					return reply.status(200).send({
						data: {
							...base,
							status: "completed",
							completedAt: status.completedAt,
							result: status.data,
						},
					});
				}

				if (status.status === "failed") {
					return reply.status(400).send({
						data: {
							...base,
							status: "failed",
						},
					});
				}

				return reply.status(200).send({
					data: base,
				});
			} catch (error: any) {
				return reply.status(404).send({ error: error.message });
			}
		},
	);

	/**
	 * PATCH /:id/jobs/:jobId - Marquer un job comme traité
	 * ❌ Non disponible hors ligne
	 */
	fastify.patch<{
		Params: { id: string; jobId: string };
		Body: { processedAt: string };
	}>("/:id/jobs/:jobId", async (request, reply) => {
		try {
			const { userId } = guardAuthenticated(request, reply);
			const { id: projectId, jobId } = request.params;

			const data = await projectService.markJobAsProcessed(
				jobId,
				projectId,
				userId,
			);

			return reply.status(200).send({ data });
		} catch (error: any) {
			if (error.statusCode) {
				return error;
			}
			fastify.log.error(`Error updating job ${request.params.jobId}:`, error);
			return reply.status(500).send({
				error: "Failed to update job",
			});
		}
	});

	/**
	 * GET /:id/jobs - Lister les jobs actifs d'un projet
	 * ❌ Non disponible hors ligne
	 */
	fastify.get<{ Params: { id: string } }>(
		"/:id/jobs",
		async (request, reply) => {
			try {
				const { userId } = guardAuthenticated(request, reply);
				const jobs = await projectService.getActiveJobs(
					request.params.id,
					userId,
				);

				return reply.status(200).send({ data: jobs });
			} catch (error: any) {
				if (error.statusCode) {
					return error;
				}
				return reply.status(403).send({ error: error.message });
			}
		},
	);

	/**
	 * GET /:id/files - Lister les fichiers d'un projet
	 * ❌ Non disponible hors ligne
	 */
	fastify.get<{ Params: { id: string } }>(
		"/:id/files",
		async (request, reply) => {
			try {
				const { userId } = guardAuthenticated(request, reply);
				const files = await projectService.getProjectFiles(
					request.params.id,
					userId,
				);

				return reply.status(200).send({ data: files });
			} catch (error: any) {
				if (error.statusCode) {
					return error;
				}
				fastify.log.error(
					`Error fetching files for project ${request.params.id}:`,
					error,
				);
				return reply.status(403).send({ error: error.message });
			}
		},
	);

	/**
	 * GET /:id/analysis - Récupérer l'analyse d'un projet
	 * ❌ Non disponible hors ligne
	 */
	fastify.get<{ Params: { id: string } }>(
		"/:id/analysis",
		async (request, reply) => {
			try {
				const { userId } = guardAuthenticated(request, reply);
				const analysis = await projectService.getProjectAnalyses(
					request.params.id,
					userId,
				);

				if (!analysis) {
					return reply.status(404).send({
						message: "Aucune analyse trouvée pour ce projet.",
					});
				}

				return { data: analysis };
			} catch (error: any) {
				return reply.status(500).send({ error: error.message });
			}
		},
	);
}
