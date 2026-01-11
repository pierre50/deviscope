"use client";

import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { createClient } from "@/utils/supabase/client";

export default function LoginPage() {
	const supabase = createClient();
	const router = useRouter();

	const [isSignUp, setIsSignUp] = useState(false);
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [loading, setLoading] = useState(false);

	const handleForgotPassword = async () => {
		if (!email) {
			toast.error("Veuillez entrer votre email d'abord.");
			return;
		}

		const { error } = await supabase.auth.resetPasswordForEmail(email, {
			redirectTo: `${window.location.origin}/reset-password`,
		});

		if (error) {
			toast.error(error.message);
		} else {
			toast.success("Lien de réinitialisation envoyé par email !");
		}
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setLoading(true);

		if (isSignUp) {
			const { error } = await supabase.auth.signUp({
				email,
				password,
				options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
			});
			if (error) {
				toast.error(error.message);
			} else {
				toast.success(
					"Vérifiez votre boîte mail pour confirmer l'inscription !",
				);
			}
		} else {
			const { error } = await supabase.auth.signInWithPassword({
				email,
				password,
			});
			if (error) {
				toast.error("Erreur : Identifiants invalides");
			} else {
				toast.success("Connexion réussie !");
				router.refresh();
				router.push("/dashboard");
			}
		}
		setLoading(false);
	};

	return (
		<div className="flex items-center justify-center min-h-screen bg-[#f8f9fa] px-4">
			<div className="w-full max-w-md p-8 bg-white rounded-2xl border shadow-sm space-y-6">
				<div className="text-center space-y-2">
					<h1 className="text-3xl font-bold tracking-tight">Deviscope</h1>
					<p className="text-sm text-muted-foreground">
						{isSignUp
							? "Créez votre compte expert"
							: "Connectez-vous à votre espace"}
					</p>
				</div>

				<form onSubmit={handleSubmit} className="space-y-4">
					<div className="space-y-2">
						<Label htmlFor="email">Email</Label>
						<Input
							id="email"
							type="email"
							placeholder="expert@exemple.com"
							required
							value={email}
							onChange={(e) => setEmail(e.target.value)}
						/>
					</div>

					<div className="space-y-2">
						<div className="flex justify-between items-center">
							<Label htmlFor="password">Mot de passe</Label>
							{!isSignUp && (
								<Button
									variant="link"
									type="button"
									onClick={handleForgotPassword}
									className="h-auto p-0 text-xs text-primary hover:underline"
								>
									Mot de passe oublié ?
								</Button>
							)}
						</div>
						<PasswordInput
							id="password"
							required
							value={password}
							onChange={(e) => setPassword(e.target.value)}
						/>
					</div>

					<Button type="submit" className="w-full" disabled={loading}>
						{loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
						{isSignUp ? "Créer mon compte" : "Se connecter"}
					</Button>
				</form>

				<div className="text-center">
					<Button
						variant="link"
						onClick={() => setIsSignUp(!isSignUp)}
						className="text-sm text-muted-foreground hover:text-primary transition-colors"
					>
						{isSignUp
							? "Déjà un compte ? Connectez-vous"
							: "Pas encore de compte ? Inscrivez-vous"}
					</Button>
				</div>
			</div>
		</div>
	);
}
