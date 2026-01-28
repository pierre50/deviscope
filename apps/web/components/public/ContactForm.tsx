"use client";

import { CheckCircle2, Send } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { apiClient } from "@/lib/api-client";

interface ContactFormProps {
	defaultValues?: {
		name?: string;
		email?: string;
		subject?: string;
	};
}

export function ContactForm({ defaultValues }: ContactFormProps) {
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [isSent, setIsSent] = useState(false);

	const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		setIsSubmitting(true);

		const formData = new FormData(e.currentTarget);
		const payload = Object.fromEntries(formData.entries());

		try {
			await apiClient.post("/contact", payload);
			setIsSent(true);
			toast.success("Message envoyé !");
		} catch (error: any) {
			toast.error(error.message || "Erreur lors de l'envoi");
		} finally {
			setIsSubmitting(false);
		}
	};

	if (isSent) {
		return (
			<div className="flex flex-col items-center justify-center py-12 text-center space-y-4">
				<div className="h-16 w-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center animate-in zoom-in duration-300">
					<CheckCircle2 size={32} />
				</div>
				<h2 className="text-2xl font-bold">C'est envoyé !</h2>
				<p className="text-muted-foreground">
					Merci pour votre message. Nous reviendrons vers vous très rapidement.
				</p>
				<Button variant="outline" onClick={() => setIsSent(false)}>
					Envoyer un autre message
				</Button>
			</div>
		);
	}

	return (
		<form onSubmit={handleSubmit} className="space-y-6">
			<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
				<div className="space-y-2">
					<label htmlFor="name" className="text-sm font-medium">
						Votre nom
					</label>
					<Input
						id="name"
						name="name"
						defaultValue={defaultValues?.name}
						placeholder="Jean Dupont"
						required
					/>
				</div>
				<div className="space-y-2">
					<label htmlFor="email" className="text-sm font-medium">
						Email professionnel
					</label>
					<Input
						id="email"
						name="email"
						type="email"
						defaultValue={defaultValues?.email}
						placeholder="jean@entreprise.fr"
						required
					/>
				</div>
			</div>

			<div className="space-y-2">
				<label htmlFor="subject" className="text-sm font-medium">
					Sujet
				</label>
				<Input
					id="subject"
					name="subject"
					defaultValue={defaultValues?.subject}
					placeholder="Comment puis-je..."
					required
				/>
			</div>

			<div className="space-y-2">
				<label htmlFor="message" className="text-sm font-medium">
					Message
				</label>
				<Textarea
					id="message"
					name="message"
					placeholder="Dites-nous en plus sur votre besoin..."
					className="min-h-[150px] resize-none"
					required
				/>
			</div>

			<Button
				type="submit"
				className="w-full sm:w-auto gap-2"
				disabled={isSubmitting}
			>
				<Send size={16} />
				{isSubmitting ? "Envoi en cours..." : "Envoyer mon message"}
			</Button>
		</form>
	);
}
