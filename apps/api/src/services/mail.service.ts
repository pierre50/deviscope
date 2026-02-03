import { APP_CONFIG } from "@deviscope/shared";
import type { FastifyInstance } from "fastify";
import { Resend } from "resend";

export class MailService {
	private resend: Resend;

	constructor(private fastify: FastifyInstance) {
		this.resend = new Resend(this.fastify.config.RESEND_API_KEY);
	}

	async sendContactEmail(payload: {
		email: string;
		name: string;
		message: string;
		subject: string;
	}) {
		const { email, name, message, subject } = payload;

		await this.resend.emails.send({
			from: "Contact Deviscope <noreply@deviscope.fr>",
			to: APP_CONFIG.SUPPORT_EMAIL,
			replyTo: email,
			subject: `[Contact] ${subject}`,
			html: `
            <div style="font-family: sans-serif; padding: 20px; color: #333;">
                <h2 style="color: #0F172A;">Nouveau message de contact</h2>
                <p><strong>De :</strong> ${name} (${email})</p>
                <p><strong>Sujet :</strong> ${subject}</p>
                <div style="background: #F8FAFC; padding: 15px; border-radius: 8px; margin-top: 20px;">
                    <p style="white-space: pre-wrap;">${message}</p>
                </div>
            </div>
        `,
		});
	}
}
