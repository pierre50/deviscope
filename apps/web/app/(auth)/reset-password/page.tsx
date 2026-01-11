"use client";

import { CheckCircle2, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { createClient } from "@/utils/supabase/client";

export default function ResetPasswordPage() {
	const supabase = createClient();
	const router = useRouter();

	const [password, setPassword] = useState("");
	const [loading, setLoading] = useState(false);
	const [isCompleted, setIsCompleted] = useState(false);

	const handleReset = async (e: React.FormEvent) => {
		e.preventDefault();
		setLoading(true);

		const { error } = await supabase.auth.updateUser({
			password: password,
		});

		if (error) {
			toast.error(error.message);
		} else {
			setIsCompleted(true);
			toast.success("Votre mot de passe a été mis à jour avec succès !");
			setTimeout(() => {
				router.push("/login");
			}, 2000);
		}
		setLoading(false);
	};

	if (isCompleted) {
		return (
			<div className="flex items-center justify-center min-h-screen bg-[#f8f9fa] px-4">
				<div className="w-full max-w-md p-8 bg-white rounded-2xl border text-center space-y-4">
					<CheckCircle2 className="w-12 h-12 text-green-500 mx-auto" />
					<h1 className="text-2xl font-bold">Mot de passe mis à jour !</h1>
					<p className="text-muted-foreground">
						Redirection vers la page de connexion...
					</p>
				</div>
			</div>
		);
	}

	return (
		<div className="flex items-center justify-center min-h-screen bg-[#f8f9fa] px-4">
			<div className="w-full max-w-md p-8 bg-white rounded-2xl border shadow-sm space-y-6">
				<div className="text-center space-y-2">
					<h1 className="text-3xl font-bold tracking-tight">
						Nouveau mot de passe
					</h1>
					<p className="text-sm text-muted-foreground">
						Choisissez un mot de passe sécurisé pour votre compte Deviscope.
					</p>
				</div>

				<form onSubmit={handleReset} className="space-y-4">
					<div className="space-y-2">
						<Label htmlFor="password">Nouveau mot de passe</Label>
						<PasswordInput
							id="password"
							placeholder="Minimum 6 caractères"
							required
							value={password}
							onChange={(e) => setPassword(e.target.value)}
						/>
					</div>

					<Button
						type="submit"
						className="w-full"
						disabled={loading || password.length < 6}
					>
						{loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
						Mettre à jour le mot de passe
					</Button>
				</form>
			</div>
		</div>
	);
}
