import type { FastifyInstance } from "fastify";
import { ProjectService } from "../services/project.service";

export async function projectRoutes(fastify: FastifyInstance) {
	// 1. GET ALL
	fastify.get("/projects", async (request, reply) => {
		try {
			const projects = await ProjectService.getAll();
			return { data: projects };
		} catch (error: any) {
			return reply.status(500).send({ error: error.message });
		}
	});

	// 2. GET ONE
	fastify.get("/projects/:id", async (request, reply) => {
		const { id } = request.params as { id: string };
		try {
			const project = await ProjectService.getById(id);
			return { data: project };
		} catch (error: any) {
			return reply.status(404).send({ error: "Project not found" });
		}
	});

	// 3. POST - Création
	fastify.post("/projects", async (request, reply) => {
		const { category, chat_state, user_id } = request.body as any;

		try {
			const newProject = await ProjectService.create({
				category,
				chat_state,
				user_id, // Optionnel pour l'instant
			});
			return reply.status(201).send({ data: newProject });
		} catch (error: any) {
			return reply.status(500).send({ error: error.message });
		}
	});

	// 4. PATCH - Mise à jour du chat_state
	fastify.patch("/projects/:id", async (request, reply) => {
		const { id } = request.params as { id: string };
		const { chat_state, status } = request.body as any;

		try {
			const updatedProject = await ProjectService.update(id, {
				chat_state,
				status,
			});
			return {
				data: updatedProject,
				message: "Project updated successfully",
			};
		} catch (error: any) {
			return reply.status(500).send({ error: error.message });
		}
	});

	// 5. DELETE
	fastify.delete("/projects/:id", async (request, reply) => {
		const { id } = request.params as { id: string };
		try {
			await ProjectService.delete(id);
			return reply.status(204).send();
		} catch (error: any) {
			return reply.status(500).send({ error: error.message });
		}
	});

	// 6. POST - Lancer l'analyse IA
	fastify.post("/projects/:id/analyze", async (request, reply) => {
		const { id } = request.params as { id: string };
		const payload = request.body;

		try {
			const aiResult = await ProjectService.analyze(id, payload);

			return {
				data: aiResult,
				message: "Expertise completed successfully",
			};
		} catch (error: any) {
			return reply.status(500).send({ error: error.message });
		}
	});
}
