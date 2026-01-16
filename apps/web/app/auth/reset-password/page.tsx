"use client";

import { CheckCircle2, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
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
			// 2. Appel à ton API Fastify avec le token en header
			// On peut le passer manuellement ici pour être sûr
			await apiClient.post(
				"/auth/reset-password",
				{ password },
				false, // isFormData
				{ Authorization: `Bearer ${token}` }, // On injecte le token du lien
			);

			setIsCompleted(true);
			toast.success("Mot de passe mis à jour avec succès !");

			// 3. On nettoie tout
			logout();

			setTimeout(() => {
				router.push("/login");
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
			<div className="flex items-center justify-center min-h-screen bg-[#f8f9fa] px-4">
				<div className="w-full max-w-md p-8 bg-white rounded-2xl border border-slate-100 text-center space-y-4 shadow-sm animate-in fade-in zoom-in duration-300">
					<div className="mx-auto w-12 h-12 bg-green-50 rounded-full flex items-center justify-center">
						<CheckCircle2 className="w-8 h-8 text-green-500" />
					</div>
					<h1 className="text-2xl font-bold text-slate-900">
						Mot de passe mis à jour !
					</h1>
					<p className="text-slate-500">
						Votre nouveau mot de passe est prêt. Redirection vers la page de
						connexion...
					</p>
				</div>
			</div>
		);
	}

	if (error) {
		return (
			<div className="flex items-center justify-center min-h-screen bg-[#f8f9fa] px-4">
				<div className="w-full max-w-md p-8 bg-white rounded-2xl border border-slate-100 text-center space-y-4 shadow-sm">
					<div className="mx-auto w-12 h-12 bg-red-50 rounded-full flex items-center justify-center">
						<div className="w-6 h-6 text-red-500">❌</div>
					</div>
					<h1 className="text-2xl font-bold text-slate-900">
						Lien expiré ou invalide
					</h1>
					<p className="text-slate-600">{error}</p>
					<Button
						onClick={() => router.push("/login")}
						className="w-full bg-blue-600 hover:bg-blue-700"
					>
						Retour à la connexion
					</Button>
				</div>
			</div>
		);
	}

	return (
		<div className="flex items-center justify-center min-h-screen bg-[#f8f9fa] px-4">
			<div className="w-full max-w-md p-8 bg-white rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/50 space-y-6 animate-in slide-in-from-bottom-4 duration-500">
				<div className="text-center space-y-2">
					<h1 className="text-3xl font-bold tracking-tight text-slate-900">
						Nouveau mot de passe
					</h1>
					<p className="text-sm text-slate-500">
						Choisissez un mot de passe sécurisé pour votre compte Deviscope.
					</p>
				</div>

				{!token && (
					<div className="p-3 bg-amber-50 border border-amber-100 rounded-xl text-amber-700 text-xs text-center">
						Attention : Aucun jeton de récupération détecté. Assurez-vous
						d'avoir cliqué sur le lien reçu par email.
					</div>
				)}

				<form onSubmit={handleReset} className="space-y-4">
					<div className="space-y-2">
						<Label htmlFor="password font-semibold text-slate-700">
							Nouveau mot de passe
						</Label>
						<PasswordInput
							id="password"
							placeholder="Minimum 6 caractères"
							required
							value={password}
							onChange={(e) => setPassword(e.target.value)}
							className="py-6 rounded-xl"
						/>
					</div>

					<Button
						type="submit"
						className="w-full py-6 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl transition-all active:scale-[0.98]"
						disabled={loading || password.length < 6 || !token}
					>
						{loading ? (
							<Loader2 className="mr-2 h-5 w-5 animate-spin" />
						) : (
							"Mettre à jour le mot de passe"
						)}
					</Button>
				</form>
			</div>
		</div>
	);
}
