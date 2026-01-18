"use client";

import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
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
			toast.error("Email ou mot de passe incorrect");
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
			<form onSubmit={handleSubmit} className="space-y-5">
				<div className="space-y-2">
					<Label
						htmlFor="email"
						className="text-sm font-semibold text-slate-700"
					>
						Email professionnel
					</Label>
					<Input
						id="email"
						type="email"
						placeholder="expert@deviscope.com"
						required
						value={email}
						onChange={(e) => setEmail(e.target.value)}
						className="rounded-xl border-slate-200 py-6"
					/>
				</div>

				<div className="space-y-2">
					<div className="flex justify-between items-center">
						<Label
							htmlFor="password"
							className="text-sm font-semibold text-slate-700"
						>
							Mot de passe
						</Label>
						<button
							type="button"
							onClick={handleForgotPassword}
							disabled={resetLoading}
							className="text-xs font-medium text-blue-600 hover:underline"
						>
							{resetLoading ? "Envoi..." : "Mot de passe oublié ?"}
						</button>
					</div>
					<PasswordInput
						id="password"
						required
						value={password}
						onChange={(e) => setPassword(e.target.value)}
						className="rounded-xl border-slate-200 py-6"
					/>
				</div>

				<Button
					type="submit"
					className="w-full py-7 bg-blue-600 hover:bg-blue-700 text-white font-bold text-lg rounded-2xl shadow-xl transition-all"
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
