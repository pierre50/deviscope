"use client";

import { type Project, STORAGE_KEYS } from "@deviscope/shared";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { useUser } from "@/context/UserContext";
import { apiClient } from "@/lib/api-client";

interface LoginFormProps {
	onSuccess: (project?: Project) => void;
}

export function LoginForm({ onSuccess }: LoginFormProps) {
	const { setProfile } = useUser();
	const [loading, setLoading] = useState(false);
	const [resetLoading, setResetLoading] = useState(false);
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [authError, setAuthError] = useState(false);
	const [emailError, setEmailError] = useState("");

	const handleForgotPassword = async () => {
		setEmailError(""); // Reset l'erreur

		if (!email.trim()) {
			setEmailError("Veuillez entrer votre email.");
			return;
		}

		if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
			setEmailError("Email invalide.");
			return;
		}

		setResetLoading(true);
		try {
			await apiClient.post("/auth/forgot-password", { email });
			toast.success("Lien de réinitialisation envoyé !");
		} catch (error: any) {
			setEmailError("Erreur lors de l'envoi de l'email");
		} finally {
			setResetLoading(false);
		}
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setLoading(true);
		setAuthError(false);
		setEmailError("");

		// Validation manuelle avant d'envoyer
		if (!email.trim()) {
			setAuthError(true);
			setLoading(false);
			return;
		}

		if (!password.trim()) {
			setAuthError(true);
			setLoading(false);
			return;
		}

		try {
			const response = await apiClient.post("/auth/signin", {
				email,
				password,
			});

			const { session, profile } = response.data;

			if (session?.accessToken) {
				localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, session.accessToken);
				localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, session.refreshToken);
				setProfile(profile);

				const projectId = localStorage.getItem(STORAGE_KEYS.TEMP_PROJECT_ID);

				if (projectId) {
					try {
						const result = await apiClient.post(
							"/projects/migrate-from-session",
							{
								projectId,
							},
						);
						onSuccess(result.data);

						toast.success("Vos projets ont été synchronisés");
					} catch (err) {
						console.warn("Migration failed:", err);
					}

					localStorage.removeItem(STORAGE_KEYS.TEMP_PROJECT_ID);
				} else {
					toast.success("Bienvenue !");
					onSuccess();
				}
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
				<FormField
					label="Email professionnel"
					error={authError ? "Email requis" : null}
				>
					<Input
						id="email"
						type="email"
						placeholder="expert@deviscope.com"
						value={email}
						error={authError}
						onChange={(e) => setEmail(e.target.value)}
						className="h-11"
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
							disabled={resetLoading || !email.trim()}
							className="text-[10px] font-medium text-primary hover:underline disabled:opacity-50 disabled:cursor-not-allowed"
						>
							{resetLoading ? "Envoi..." : "Mot de passe oublié ?"}
						</button>
					</div>
					<PasswordInput
						id="password"
						value={password}
						error={authError}
						onChange={(e) => setPassword(e.target.value)}
						className="h-11"
					/>
					{authError && (
						<p className="text-[10px] text-red-500 font-medium">
							Email ou mot de passe manquant.
						</p>
					)}
					{emailError && (
						<p className="text-[10px] text-red-500 font-medium">{emailError}</p>
					)}
				</div>

				<Button
					type="submit"
					className="w-full py-6 bg-primary hover:bg-primary/90 text-white font-bold text-base rounded-[var(--radius)] shadow-lg transition-all"
					loading={loading}
				>
					Se connecter
				</Button>
			</form>
		</div>
	);
}
