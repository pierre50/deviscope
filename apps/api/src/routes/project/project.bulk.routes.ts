import type { FastifyInstance } from "fastify";
import {
	guardAuthenticated,
	guardProjectOwnership,
} from "@/routes/guards/project.guards";
import { enqueueAnalysis } from "@/services/jobs/jobQueue";
import { ProfileService } from "@/services/profile.service";
import { ProjectService } from "@/services/project";
import { getErrorMessage } from "@/utils/utils";

export async function projectBulkRoutes(fastify: FastifyInstance) {
	const projectService = new ProjectService(fastify);
	const profileService = new ProfileService(fastify);

	/**
	 * POST /:id/bulk-analyze-from-files — Lance une analyse pour des fichiers déjà uploadés
	 *
	 * - Prend { fileIds: string[] } dans le body
	 * - Télécharge chaque fichier depuis le storage, extrait les images
	 * - Crée les analyses et les jobs comme bulk-analyze
	 * - Quota décrémenté de N analyses
	 */
	fastify.post<{ Params: { id: string }; Body: { fileIds: string[] } }>(
		"/:id/bulk-analyze-from-files",
		async (request, reply) => {
			const projectId = request.params.id;
			const { fileIds } = request.body;

			try {
				const { userId } = guardAuthenticated(request, reply);
				const { project } = await guardProjectOwnership(
					request,
					reply,
					projectService,
					projectId,
				);

				if (!fileIds?.length) {
					return reply.status(400).send({ error: "Aucun fichier fourni" });
				}

				// Vérification et décrémentation du quota
				const profile = await profileService.getByUserId(userId);

				if (profile?.planType !== "pro") {
					const remaining = profile?.analysesRemaining ?? 0;

					if (remaining < fileIds.length) {
						return reply.status(403).send({
							error: `Quota insuffisant : il vous reste ${remaining} analyse(s) disponible(s), vous tentez d'en lancer ${fileIds.length}.`,
							code: "ANALYSIS_LIMIT_REACHED",
							limitReached: true,
						});
					}

					const { error: decrementError } = await fastify.supabase
						.from("profiles")
						.update({ analyses_remaining: remaining - fileIds.length })
						.eq("id", userId)
						.gte("analyses_remaining", fileIds.length);

					if (decrementError)
						throw new Error("Impossible de décrémenter les analyses");
				}

				const jobIds: string[] = [];

				for (const fileId of fileIds) {
					const file = await projectService.files.getFileById(
						projectId,
						fileId,
					);
					if (!file) continue;

					// Télécharge le fichier depuis le storage
					const { buffer } = await projectService.files.getFileStream(
						projectId,
						fileId,
					);

					// Extraction PDF → images base64
					const images =
						await projectService.analysis.convertPdfToImages(buffer);

					// Pré-créer l'analyse (status: pending)
					const { data: emptyAnalysis, error: analysisError } =
						await fastify.supabase
							.from("project_analyses")
							.insert({
								project_id: projectId,
								user_id: userId,
								type: "quote_analysis",
								file_id: fileId,
								status: "pending",
								group_id: null,
								data: {},
								metadata: {},
							})
							.select("id")
							.single();

					if (analysisError || !emptyAnalysis)
						throw new Error("Impossible de pré-créer l'analyse");

					const jobId = await enqueueAnalysis({
						projectId,
						userId,
						autoComparison: true,
						type: "quote_analysis",
						files: images,
						history: "",
						zipCode: project.zipCode ?? undefined,
						analysisId: emptyAnalysis.id,
					});

					const { error: jobError } = await fastify.supabase
						.from("project_jobs")
						.insert({
							project_id: projectId,
							type: "quote_analysis",
							status: "START",
							progress: 0,
							job_id: jobId,
							analysis_id: emptyAnalysis.id,
						});

					if (jobError) throw new Error("Impossible de créer le job en base");

					jobIds.push(jobId);
				}

				return reply.status(202).send({
					data: { jobIds, count: jobIds.length },
				});
			} catch (error: unknown) {
				return reply.status(500).send({ error: getErrorMessage(error) });
			}
		},
	);

	/**
	 * POST /:id/bulk-analyze — Upload N PDFs et lance une analyse par PDF
	 *
	 * - Extrait les images du PDF en amont (pdf2pic) avant d'enqueuer
	 * - type: "quote_analysis", autoComparison: true
	 * - Pas de chatContext — ne touche pas au currentStep du projet
	 * - Quota décrémenté de N analyses
	 */
	fastify.post<{ Params: { id: string } }>(
		"/:id/bulk-analyze",
		async (request, reply) => {
			const projectId = request.params.id;

			try {
				const { userId } = guardAuthenticated(request, reply);
				const { project } = await guardProjectOwnership(
					request,
					reply,
					projectService,
					projectId,
				);

				const parts = request.files({ limits: { files: 20 } });

				const uploadedFiles: {
					buffer: Buffer;
					filename: string;
					mimetype: string;
					size: number;
				}[] = [];

				for await (const part of parts) {
					if (part.mimetype !== "application/pdf") {
						return reply
							.status(400)
							.send({ error: "Seuls les fichiers PDF sont acceptés" });
					}
					const buffer = await part.toBuffer();
					uploadedFiles.push({
						buffer,
						filename: part.filename,
						mimetype: part.mimetype,
						size: buffer.length,
					});
				}

				if (uploadedFiles.length === 0) {
					return reply.status(400).send({ error: "Aucun fichier fourni" });
				}

				// Vérification et décrémentation du quota
				const profile = await profileService.getByUserId(userId);

				if (profile?.planType !== "pro") {
					const remaining = profile?.analysesRemaining ?? 0;

					if (remaining < uploadedFiles.length) {
						return reply.status(403).send({
							error: `Quota insuffisant : il vous reste ${remaining} analyse(s) disponible(s), vous tentez d'en lancer ${uploadedFiles.length}.`,
							code: "ANALYSIS_LIMIT_REACHED",
							limitReached: true,
						});
					}

					const { error: decrementError } = await fastify.supabase
						.from("profiles")
						.update({ analyses_remaining: remaining - uploadedFiles.length })
						.eq("id", userId)
						.gte("analyses_remaining", uploadedFiles.length);

					if (decrementError)
						throw new Error("Impossible de décrémenter les analyses");
				}

				const jobIds: string[] = [];

				for (const file of uploadedFiles) {
					// Upload dans le storage
					const uploadedFile = await projectService.files.uploadProjectFile(
						project,
						userId,
						request.sessionId,
						file.buffer,
						file.filename,
						file.mimetype,
						file.size,
						null,
					);

					// Pré-créer l'analyse (status: pending) — sera mise à jour par le worker
					const { data: emptyAnalysis, error: analysisError } =
						await fastify.supabase
							.from("project_analyses")
							.insert({
								project_id: projectId,
								user_id: userId,
								type: "quote_analysis",
								file_id: uploadedFile.id,
								status: "pending",
								group_id: null,
								data: {},
								metadata: {},
							})
							.select("id")
							.single();

					if (analysisError || !emptyAnalysis)
						throw new Error("Impossible de pré-créer l'analyse");

					// Extraction PDF → images base64 en amont avant d'enqueuer
					const files = await projectService.analysis.convertPdfToImages(
						file.buffer,
					);

					const jobId = await enqueueAnalysis({
						projectId,
						userId,
						autoComparison: true,
						type: "quote_analysis",
						files,
						history: "",
						zipCode: project.zipCode ?? undefined,
						analysisId: emptyAnalysis.id,
					});

					const { error: jobError } = await fastify.supabase
						.from("project_jobs")
						.insert({
							project_id: projectId,
							type: "quote_analysis",
							status: "START",
							progress: 0,
							job_id: jobId,
							analysis_id: emptyAnalysis.id,
						});

					if (jobError) throw new Error("Impossible de créer le job en base");

					jobIds.push(jobId);
				}

				return reply.status(202).send({
					data: { jobIds, count: jobIds.length },
				});
			} catch (error: unknown) {
				return reply.status(500).send({ error: getErrorMessage(error) });
			}
		},
	);

	/**
	 * POST /:id/retry-analysis/:analysisId — Relancer une analyse en erreur
	 */
	fastify.post<{ Params: { id: string; analysisId: string } }>(
		"/:id/retry-analysis/:analysisId",
		async (request, reply) => {
			const { id: projectId, analysisId } = request.params;

			try {
				const { userId } = guardAuthenticated(request, reply);
				const { project } = await guardProjectOwnership(
					request,
					reply,
					projectService,
					projectId,
				);

				const { data: analysis, error: fetchError } = await fastify.supabase
					.from("project_analyses")
					.select("id, file_id")
					.eq("id", analysisId)
					.eq("project_id", projectId)
					.single();

				if (fetchError || !analysis?.file_id)
					return reply.status(404).send({ error: "Analyse introuvable" });

				await fastify.supabase
					.from("project_analyses")
					.update({ status: "pending", data: {}, metadata: {} })
					.eq("id", analysisId);

				await fastify.supabase
					.from("project_jobs")
					.delete()
					.eq("analysis_id", analysisId);

				const { buffer } = await projectService.files.getFileStream(
					projectId,
					analysis.file_id,
				);
				const images = await projectService.analysis.convertPdfToImages(buffer);

				const jobId = await enqueueAnalysis({
					projectId,
					userId,
					autoComparison: true,
					type: "quote_analysis",
					files: images,
					history: "",
					zipCode: project.zipCode ?? undefined,
					analysisId,
				});

				await fastify.supabase.from("project_jobs").insert({
					project_id: projectId,
					type: "quote_analysis",
					status: "START",
					progress: 0,
					job_id: jobId,
					analysis_id: analysisId,
				});

				return reply.status(202).send({ data: { jobId } });
			} catch (error: unknown) {
				return reply.status(500).send({ error: getErrorMessage(error) });
			}
		},
	);
}
