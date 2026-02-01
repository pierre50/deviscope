"use client";

import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { useUser } from "@/context/UserContext";
import { apiClient } from "@/lib/api-client";

interface LoginFormProps {
	onSuccess: () => void;
}

export function LoginForm({ onSuccess }: LoginFormProps) {
	const { setProfile } = useUser();
	const [loading, setLoading] = useState(false);
	const [resetLoading, setResetLoading] = useState(false);
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");

	// État d'erreur global pour le login
	const [authError, setAuthError] = useState(false);

	const handleForgotPassword = async () => {
		if (!email) {
			toast.error("Veuillez entrer votre email.");
			return;
		}
		setResetLoading(true);
		try {
			await apiClient.post("/auth/forgot-password", { email });
			toast.success("Lien de réinitialisation envoyé !");
		} catch (error: any) {
			toast.error("Erreur lors de l'envoi de l'email");
		} finally {
			setResetLoading(false);
		}
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setLoading(true);
		setAuthError(false); // Reset l'erreur à chaque tentative

		try {
			const response = await apiClient.post("/auth/signin", {
				email,
				password,
			});

			const { session, profile } = response.data;

			if (session?.accessToken) {
				localStorage.setItem("supabase.access_token", session.accessToken);
				localStorage.setItem("supabase.refresh_token", session.refreshToken);
				setProfile(profile);
				toast.success("Content de vous revoir !");
				onSuccess();
			}
		} catch (error: any) {
			setAuthError(true);
			toast.error("Email ou mot de passe incorrect");
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
			<form onSubmit={handleSubmit} className="space-y-5">
				<FormField label="Email professionnel" error={authError ? "" : null}>
					<Input
						id="email"
						type="email"
						placeholder="expert@deviscope.com"
						required
						value={email}
						error={authError}
						onChange={(e) => setEmail(e.target.value)}
						className="h-11" // h-11 est un bon compromis pour le style "large" sans être démesuré
					/>
				</FormField>

				<div className="space-y-1.5">
					<div className="flex justify-between items-center">
						<label className="text-xs font-semibold text-slate-700">
							Mot de passe
						</label>
						<button
							type="button"
							onClick={handleForgotPassword}
							disabled={resetLoading}
							className="text-[10px] font-medium text-primary hover:underline"
						>
							{resetLoading ? "Envoi..." : "Mot de passe oublié ?"}
						</button>
					</div>
					<PasswordInput
						id="password"
						required
						value={password}
						error={authError}
						onChange={(e) => setPassword(e.target.value)}
						className="h-11"
					/>
					{authError && (
						<p className="text-[10px] text-red-500 font-medium">
							Identifiants invalides.
						</p>
					)}
				</div>

				<Button
					type="submit"
					className="w-full py-6 bg-primary hover:bg-primary/90 text-white font-bold text-base rounded-[var(--radius)] shadow-lg transition-all"
					disabled={loading}
				>
					{loading ? (
						<div className="flex items-center gap-2">
							<Loader2 className="h-5 w-5 animate-spin" />
							<span>Connexion...</span>
						</div>
					) : (
						"Accéder à l'espace expert"
					)}
				</Button>
			</form>
		</div>
	);
}
