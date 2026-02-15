"use client";

import { validatePasswordFrontend } from "@deviscope/shared";
import { CheckCircle2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { PasswordRequirements } from "@/components/auth/PasswordRequirement";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { Typography } from "@/components/ui/Typography";
import { useUser } from "@/context/UserContext";
import { apiClient } from "@/lib/api-client";

export default function ResetPasswordPage() {
	const router = useRouter();
	const { logout } = useUser();

	const [password, setPassword] = useState("");
	const [loading, setLoading] = useState(false);
	const [isCompleted, setIsCompleted] = useState(false);
	const [token, setToken] = useState<string | null>(null);
	const [error, setError] = useState<string | null>(null);

	const passwordValidation = validatePasswordFrontend(password);
	const passwordError =
		password.length > 0
			? !passwordValidation.isValid
				? "Le mot de passe ne respecte pas tous les critères"
				: null
			: null;

	useEffect(() => {
		const hash = window.location.hash;
		if (hash) {
			const params = new URLSearchParams(hash.substring(1));
			const accessToken = params.get("access_token");
			const errorCode = params.get("error_code");
			const errorDesc = params.get("error_description");

			if (accessToken) {
				setToken(accessToken);
			} else if (errorCode) {
				setError(
					errorDesc ? decodeURIComponent(errorDesc) : `Erreur : ${errorCode}`,
				);
			} else {
				setError(
					"Lien invalide. Assurez-vous d'avoir cliqué sur le lien reçu par email.",
				);
			}
		} else {
			setError("Lien invalide ou expiré.");
		}
	}, []);

	const handleReset = async (e: React.FormEvent) => {
		e.preventDefault();

		if (!token) {
			toast.error("Lien invalide ou expiré. Veuillez refaire une demande.");
			return;
		}

		setLoading(true);

		try {
			await apiClient.post("/auth/reset-password", { password }, false, {
				Authorization: `Bearer ${token}`,
			});

			setIsCompleted(true);
			toast.success("Mot de passe mis à jour avec succès !");

			logout();

			setTimeout(() => {
				router.push("/auth/login");
			}, 3000);
		} catch (error: any) {
			console.error(error);
			toast.error("Erreur lors de la mise à jour. Le lien a peut-être expiré.");
		} finally {
			setLoading(false);
		}
	};

	if (isCompleted) {
		return (
			<div className="flex items-center justify-center min-h-screen bg-slate-50/50 px-4">
				<div className="w-full max-w-md p-8 bg-white rounded-[var(--radius)] border border-slate-100 text-center space-y-4 shadow-sm animate-in fade-in zoom-in duration-300">
					<div className="mx-auto w-12 h-12 bg-emerald-50 rounded-full flex items-center justify-center">
						<CheckCircle2 className="w-8 h-8 text-emerald-600" />
					</div>
					<Typography variant="h2">Mot de passe mis à jour !</Typography>
					<Typography variant="p" color="muted">
						Votre nouveau mot de passe est prêt. Redirection vers la
						connexion...
					</Typography>
				</div>
			</div>
		);
	}

	if (error) {
		return (
			<div className="flex items-center justify-center min-h-screen bg-slate-50/50 px-4">
				<div className="w-full max-w-md p-8 bg-white rounded-[var(--radius)] border border-slate-100 text-center space-y-4 shadow-sm">
					<div className="mx-auto w-12 h-12 bg-red-50 rounded-full flex items-center justify-center">
						<span className="text-xl">❌</span>
					</div>
					<Typography variant="h2">Lien expiré ou invalide</Typography>
					<Typography variant="p" color="muted">
						{error}
					</Typography>
					<Button onClick={() => router.push("/auth/login")} fullWidth>
						Retour à la connexion
					</Button>
				</div>
			</div>
		);
	}

	return (
		<div className="flex items-center justify-center min-h-screen bg-slate-50/50 px-4">
			<div className="w-full max-w-md p-8 bg-white rounded-[var(--radius)] border border-slate-100 shadow-sm space-y-6 animate-in slide-in-from-bottom-4 duration-500">
				<div className="text-center space-y-2">
					<Typography variant="h2">Nouveau mot de passe</Typography>
					<Typography variant="p" color="muted">
						Choisissez un mot de passe sécurisé pour votre compte Deviscope.
					</Typography>
				</div>

				{!token && (
					<div className="p-3 bg-amber-50 border border-amber-100 rounded-[var(--radius)]">
						<Typography variant="xs" color="warning">
							Aucun jeton de récupération détecté. Assurez-vous d'avoir cliqué
							sur le lien reçu par email.
						</Typography>
					</div>
				)}

				<form onSubmit={handleReset} className="space-y-4">
					<FormField
						id="password"
						label="Nouveau mot de passe"
						error={passwordError}
					>
						<PasswordInput
							id="password"
							placeholder="Au moins 8 caractères"
							required
							value={password}
							onChange={(e) => setPassword(e.target.value)}
							error={!!passwordError}
							className="h-11"
						/>

						{/* ✅ Afficher les critères */}
						{password && (
							<PasswordRequirements validation={passwordValidation} />
						)}
					</FormField>

					<Button
						type="submit"
						fullWidth
						loading={loading}
						disabled={!passwordValidation.isValid || !token}
					>
						Mettre à jour le mot de passe
					</Button>
				</form>
			</div>
		</div>
	);
}
