import type {
	AnalyseProjectBody,
	CreateProjectBody,
	UpdateProjectBody,
} from "@deviscope/shared";
import type { FastifyInstance } from "fastify";
import { getJobStatus } from "@/services/jobs/jobQueue";
import { ProjectService } from "@/services/project.service";
//import { ScraperService } from "@/services/scraper.service";

export async function projectRoutes(fastify: FastifyInstance) {
	const projectService = new ProjectService(fastify);
	//const scraperService = new ScraperService(fastify);

	fastify.get("/", async (request, reply) => {
		try {
			const projects = await projectService.getAll((request.user as any).id);
			return { data: projects };
		} catch (error: any) {
			return reply.status(500).send({ error: error.message });
		}
	});

	fastify.get("/archived", async (request, reply) => {
		try {
			const projects = await projectService.getArchived(
				(request.user as any).id,
			);
			return { data: projects };
		} catch (error: any) {
			return reply.status(500).send({ error: error.message });
		}
	});

	fastify.get("/:id", async (request, reply) => {
		const { id } = request.params as { id: string };
		try {
			const project = await projectService.getById(
				id,
				(request.user as any).id,
			);
			if (!project)
				return reply.status(404).send({ error: "Projet non trouvé" });
			return { data: project };
		} catch (error: any) {
			return reply.status(500).send({ error: error.message });
		}
	});

	fastify.post<{ Body: CreateProjectBody }>("/", async (request, reply) => {
		const { name, chatState, category } = request.body;
		try {
			const newProject = await projectService.create({
				name,
				category,
				chatState,
				userId: (request.user as any).id,
			});
			return reply.status(201).send({ data: newProject });
		} catch (error: any) {
			return reply.status(500).send({ error: error.message });
		}
	});

	fastify.patch<{ Body: UpdateProjectBody }>("/:id", async (request, reply) => {
		const { id } = request.params as { id: string };
		const { name, chatState, status, category } = request.body;
		try {
			const updatedProject = await projectService.update(
				id,
				(request.user as any).id,
				{
					category,
					name,
					chatState,
					status,
				},
			);
			return { data: updatedProject };
		} catch (error: any) {
			return reply
				.status(403)
				.send({ error: "Action non autorisée sur ce projet" });
		}
	});

	fastify.delete("/:id", async (request, reply) => {
		const { id } = request.params as { id: string };
		try {
			await projectService.delete(id, (request.user as any).id);
			return reply.status(204).send();
		} catch (error: any) {
			return reply
				.status(403)
				.send({ error: "Impossible de supprimer ce projet" });
		}
	});

	/*fastify.post<{ Body: AnalyseProjectBody }>(
		"/:id/analyze",
		async (request, reply) => {
			const { id } = request.params as { id: string };
			const { chatState, category, type } = request.body;
			try {
				const aiResult = await projectService.analyze(
					id,
					(request.user as any).id,
					{ chatState, type, category },
				);
				return { data: aiResult };
			} catch (error: any) {
				return reply.status(500).send({ error: error.message });
			}
		},
	);*/
	fastify.post<{ Body: AnalyseProjectBody }>(
		"/:id/analyze",
		async (request, reply) => {
			const { id } = request.params as { id: string };
			const { chatState, category, type } = request.body;

			try {
				const job = await projectService.analyzeViaQueue(
					id,
					(request.user as any).id,
					{ chatState, category, type },
				);

				return reply.status(202).send({ data: job });
			} catch (error: any) {
				return reply.status(500).send({ error: error.message });
			}
		},
	);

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
				// Si complété, retourner les données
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

				// Si échoué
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

	fastify.patch<{
		Params: { id: string; jobId: string };
		Body: { processedAt: string };
	}>("/:id/jobs/:jobId", async (request, reply) => {
		const { id: projectId, jobId } = request.params;

		try {
			const userId = (request.user as any).id;

			const data = await projectService.markJobAsProcessed(
				jobId,
				projectId,
				userId,
			);
			return reply.status(200).send({ data });
		} catch (err: any) {
			fastify.log.error(`Error updating job ${jobId}:`, err);
			return reply.status(500).send({
				error: "Failed to update job",
			});
		}
	});

	fastify.post("/:id/upload", async (request, reply) => {
		const { id } = request.params as { id: string };
		const data = await request.file();

		if (!data) {
			return reply.status(400).send({ error: "Aucun fichier détecté" });
		}

		try {
			const buffer = await data.toBuffer();

			const fileObject = await projectService.uploadProjectFile(
				id,
				(request.user as any).id,
				buffer,
				data.filename,
				data.mimetype,
				buffer.length,
				fastify.config.BACKEND_URL,
			);

			return { data: { file: fileObject } };
		} catch (error: any) {
			request.log.error(error);
			const statusCode = error.statusCode || 500;
			return reply
				.status(statusCode)
				.send({ error: error.message || "Erreur lors de l'upload" });
		}
	});

	fastify.delete("/:id/documents/:fileId", async (request, reply) => {
		const { id: projectId, fileId } = request.params as {
			id: string;
			fileId: string;
		};

		try {
			const userId = (request.user as any).id;

			await projectService.deleteProjectFile(projectId, fileId, userId);

			return {
				data: {
					success: true,
					message: "Fichier supprimé avec succès",
				},
			};
		} catch (error: any) {
			request.log.error(error);
			const statusCode = error.statusCode || 500;
			return reply
				.status(statusCode)
				.send({ error: error.message || "Erreur lors de la suppression" });
		}
	});

	fastify.get<{ Params: { id: string } }>(
		"/:id/jobs",
		async (request, reply) => {
			const { id: projectId } = request.params;
			const userId = request.user?.id;

			if (!userId) {
				return reply.status(401).send({ error: "Unauthorized" });
			}

			try {
				const jobs = await projectService.getActiveJobs(projectId, userId);

				return reply.status(200).send({ data: jobs });
			} catch (err: any) {
				return reply.status(403).send({ error: err.message });
			}
		},
	);

	fastify.get<{ Params: { id: string } }>(
		"/:id/files",
		async (request, reply) => {
			const { id: projectId } = request.params;
			const userId = request.user?.id;

			if (!userId) {
				return reply.status(401).send({ error: "Unauthorized" });
			}

			try {
				const files = await projectService.getProjectFiles(projectId, userId);

				return reply.status(200).send({ data: files });
			} catch (err: any) {
				fastify.log.error(
					`Error fetching files for project ${projectId}:`,
					err,
				);
				return reply.status(403).send({ error: err.message });
			}
		},
	);

	fastify.get("/:projectId/files/:fileId/view", async (request, reply) => {
		const { projectId, fileId } = request.params as {
			projectId: string;
			fileId: string;
		};

		try {
			const { buffer, mimeType } = await projectService.getFileStream(
				projectId,
				fileId,
				(request.user as any).id,
			);

			return reply
				.type(mimeType)
				.header("Cache-Control", "public, max-age=3600")
				.send(buffer);
		} catch (error: any) {
			request.log.error(error);
			return reply.status(403).send({ error: "Accès refusé" });
		}
	});

	fastify.get<{ Params: { id: string } }>(
		"/:id/analysis",
		async (request, reply) => {
			const { id } = request.params;
			const userId = (request.user as any).id;

			try {
				const analysis = await projectService.getProjectAnalyses(id, userId);
				if (!analysis) {
					return reply
						.status(404)
						.send({ message: "Aucune analyse trouvée pour ce projet." });
				}
				return { data: analysis };
			} catch (error: any) {
				return reply.status(500).send({ error: error.message });
			}
		},
	);

	/*fastify.post<{
		Params: { id: string };
		Body: { url: string; groupId: string };
	}>("/:id/scrape", async (request, reply) => {
		const { id: projectId } = request.params;
		const { url, groupId } = request.body;
		const userId = (request.user as any).id;

		// Validation de base
		if (!url || !url.startsWith("http")) {
			return reply.status(400).send({ error: "Une URL valide est requise" });
		}

		if (!groupId) {
			return reply
				.status(400)
				.send({ error: "Le groupId est requis pour lier l'annonce" });
		}

		try {
			const result = await scraperService.scrapeAndAnalyzeProperty(
				projectId,
				groupId,
				userId,
				url,
				fastify.config.BACKEND_URL,
			);

			// 3. On renvoie tout au front (le titre servira pour le message du bot)
			return {
				success: true,
				data: result,
			};
		} catch (error: any) {
			request.log.error(`[Route Scrape] ${error.message}`);
			return reply.status(500).send({
				error:
					"Nous n'avons pas pu récupérer les informations de cette annonce.",
			});
		}
	});*/
}
