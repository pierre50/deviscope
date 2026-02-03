"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { toast } from "sonner";
import { Brand } from "@/components/ui/Brand";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { apiClient } from "@/lib/api-client";

function RequestVerificationEmailContent() {
	const searchParams = useSearchParams();
	const [email, setEmail] = useState("");
	const [isLoading, setIsLoading] = useState(false);
	const [emailError, setEmailError] = useState("");

	const error = searchParams.get("error");

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setEmailError("");

		if (!email.trim()) {
			setEmailError("Veuillez entrer votre email.");
			return;
		}

		if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
			setEmailError("Email invalide.");
			return;
		}

		setIsLoading(true);

		try {
			await apiClient.post("/auth/resend-verification-email", { email });
			toast.success("Un lien de vérification a été envoyé à votre email");
			setEmail("");
		} catch (error: any) {
			setEmailError("Erreur lors de l'envoi du lien");
			console.error(error);
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<div className="w-full max-w-md p-8 bg-white rounded-[var(--radius)] border shadow-xl shadow-slate-200/50">
			<div className="flex flex-col items-center mb-8 space-y-2">
				<Brand />
				<p className="text-sm text-slate-500 font-medium">
					Renvoyer un lien de vérification
				</p>
			</div>

			{error === "otp_expired" && (
				<div className="mb-6 p-4 bg-orange-50 border border-orange-200 rounded-[var(--radius)]">
					<p className="text-sm text-orange-700 font-medium">
						Le lien a expiré. Entrez votre email pour en recevoir un nouveau.
					</p>
				</div>
			)}

			{error === "otp_invalid" && (
				<div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-[var(--radius)]">
					<p className="text-sm text-red-700 font-medium">
						Le lien est invalide. Entrez votre email pour en recevoir un
						nouveau.
					</p>
				</div>
			)}

			<form onSubmit={handleSubmit} className="space-y-5">
				<FormField label="Email professionnel" error={emailError}>
					<Input
						id="email"
						type="email"
						placeholder="expert@deviscope.com"
						value={email}
						onChange={(e) => setEmail(e.target.value)}
						className="h-11"
						error={!!emailError}
					/>
				</FormField>

				<button
					type="submit"
					disabled={isLoading}
					className="w-full py-6 bg-primary hover:bg-primary/90 text-white font-bold text-base rounded-[var(--radius)] shadow-lg transition-all disabled:opacity-50"
				>
					{isLoading ? "Envoi..." : "Renvoyer le lien"}
				</button>
			</form>

			<p className="text-center text-sm text-slate-500 mt-6">
				<a href="/login" className="text-primary hover:underline font-medium">
					Retour à la connexion
				</a>
			</p>
		</div>
	);
}

export default function RequestVerificationEmailPage() {
	return (
		<div className="flex items-center justify-center min-h-[calc(100vh-64px)] bg-slate-50 px-4">
			<Suspense
				fallback={
					<div className="text-slate-400 font-medium">Chargement...</div>
				}
			>
				<RequestVerificationEmailContent />
			</Suspense>
		</div>
	);
}
