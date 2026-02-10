"use client";

import { CheckCircle2, Loader2, Send } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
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
			<div className="flex flex-col items-center justify-center py-12 text-center space-y-4 animate-in fade-in zoom-in duration-500">
				<div className="h-16 w-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
					<CheckCircle2 size={32} />
				</div>
				<h2 className="text-2xl font-bold text-slate-900">C'est envoyé !</h2>
				<p className="text-slate-500 max-w-[300px]">
					Merci pour votre message. Nous reviendrons vers vous très rapidement.
				</p>
				<Button
					variant="outline"
					onClick={() => setIsSent(false)}
				>
					Envoyer un autre message
				</Button>
			</div>
		);
	}

	return (
		<form onSubmit={handleSubmit} className="space-y-6">
			<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
				<FormField label="Votre nom">
					<Input
						id="name"
						name="name"
						defaultValue={defaultValues?.name}
						placeholder="Jean Dupont"
						required
						className="h-10"
					/>
				</FormField>

				<FormField label="Email">
					<Input
						id="email"
						name="email"
						type="email"
						defaultValue={defaultValues?.email}
						placeholder="jean@entreprise.fr"
						required
						className="h-10"
					/>
				</FormField>
			</div>

			<FormField label="Sujet">
				<Input
					id="subject"
					name="subject"
					defaultValue={defaultValues?.subject}
					placeholder="Comment puis-je..."
					required
					className="h-10"
				/>
			</FormField>

			<FormField label="Message">
				<Textarea
					id="message"
					name="message"
					placeholder="Dites-nous en plus sur votre besoin..."
					className="min-h-[150px] resize-none"
					required
				/>
			</FormField>

			<Button
				type="submit"
				variant="default"
				size="lg"
				loading={isSubmitting}
				fullWidth
			>
				<Send />
				Envoyer mon message
			</Button>
		</form>
	);
}
