"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { toast } from "sonner";
import { Alert } from "@/components/ui/Alert";
import { Brand } from "@/components/ui/Brand";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Typography } from "@/components/ui/Typography";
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
		<div className="w-full max-w-md">
			<Card>
				<CardHeader>
					<div className="flex flex-col items-center space-y-2">
						<Brand />
						<Typography variant="p">
							Renvoyer un lien de vérification
						</Typography>
					</div>
				</CardHeader>
				<CardContent>
					{error === "otp_expired" && (
						<Alert variant="warning" className="mb-4">
							Le lien a expiré. Entrez votre email pour en recevoir un nouveau.
						</Alert>
					)}

					{error === "otp_invalid" && (
						<Alert variant="warning" className="mb-4">
							Le lien est invalide. Entrez votre email pour en recevoir un
							nouveau.
						</Alert>
					)}

					<form onSubmit={handleSubmit} className="space-y-5">
						<FormField id="email" label="Email" error={emailError}>
							<Input
								id="email"
								type="email"
								placeholder="expert@deviscope.com"
								value={email}
								onChange={(e) => setEmail(e.target.value)}
								error={!!emailError}
							/>
						</FormField>

						<Button
							type="submit"
							variant="default"
							loading={isLoading}
							fullWidth
						>
							Renvoyer le lien
						</Button>
					</form>

					<Button variant="link" fullWidth className="text-center mt-6">
						<Link href="/login">Retour à la connexion</Link>
					</Button>
				</CardContent>
			</Card>
		</div>
	);
}

export default function RequestVerificationEmailPage() {
	return (
		<div className="flex items-center justify-center min-h-[calc(100vh-64px)] bg-slate-50 px-4">
			<Suspense fallback={<Typography variant="p">Chargement...</Typography>}>
				<RequestVerificationEmailContent />
			</Suspense>
		</div>
	);
}
