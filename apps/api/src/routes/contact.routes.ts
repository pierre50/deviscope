import type { FastifyInstance } from "fastify";
import { MailService } from "@/services/mail.service";

export async function contactRoutes(fastify: FastifyInstance) {
	const mailService = new MailService(fastify);

	fastify.post("/contact", async (request, reply) => {
		try {
			await mailService.sendContactEmail(request.body as any);

			return {
				success: true,
				data: { message: "Message envoyé." },
			};
		} catch (error: any) {
			return reply.status(400).send({ message: error.message });
		}
	});
}
