import type { FastifyInstance } from "fastify";
import { ProjectService } from "../services/project.service";

export async function projectRoutes(fastify: FastifyInstance) {
	// 1. GET ALL - Uniquement les miens
	fastify.get("/projects", async (request: any, reply) => {
		try {
			const projects = await ProjectService.getAll(request.user.id);
			return { data: projects };
		} catch (error: any) {
			return reply.status(500).send({ error: error.message });
		}
	});

	// 2. GET ONE - Sécurisé par ID projet ET ID user
	fastify.get("/projects/:id", async (request: any, reply) => {
		const { id } = request.params as { id: string };
		try {
			const project = await ProjectService.getById(id, request.user.id);
			if (!project)
				return reply.status(404).send({ error: "Projet non trouvé" });
			return { data: project };
		} catch (error: any) {
			return reply.status(500).send({ error: error.message });
		}
	});

	// 3. POST - Création
	fastify.post("/projects", async (request: any, reply) => {
		const { category, chat_state } = request.body as any;
		try {
			const newProject = await ProjectService.create({
				category,
				chat_state,
				user_id: request.user.id, // Forcé par le token
			});
			return reply.status(201).send({ data: newProject });
		} catch (error: any) {
			return reply.status(500).send({ error: error.message });
		}
	});

	// 4. PATCH - Mise à jour (Vérifie la propriété avant)
	fastify.patch("/projects/:id", async (request: any, reply) => {
		const { id } = request.params as { id: string };
		const { chat_state, status } = request.body as any;
		try {
			const updatedProject = await ProjectService.update(id, request.user.id, {
				chat_state,
				status,
			});
			return { data: updatedProject };
		} catch (error: any) {
			return reply
				.status(403)
				.send({ error: "Action non autorisée sur ce projet" });
		}
	});

	// 5. DELETE - Sécurisé
	fastify.delete("/projects/:id", async (request: any, reply) => {
		const { id } = request.params as { id: string };
		try {
			await ProjectService.delete(id, request.user.id);
			return reply.status(204).send();
		} catch (error: any) {
			return reply
				.status(403)
				.send({ error: "Impossible de supprimer ce projet" });
		}
	});

	// 6. POST - Analyse IA (Vérifie la propriété avant)
	fastify.post("/projects/:id/analyze", async (request: any, reply) => {
		const { id } = request.params as { id: string };
		try {
			const aiResult = await ProjectService.analyze(
				id,
				request.user.id,
				request.body,
			);
			return { data: aiResult };
		} catch (error: any) {
			return reply.status(500).send({ error: error.message });
		}
	});
}
