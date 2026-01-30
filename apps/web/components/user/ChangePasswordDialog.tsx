"use client";

import { Loader2, Lock } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { PasswordField } from "@/components/auth/PasswordField"; // Ton nouveau composant
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { Separator } from "@/components/ui/separator";
import { apiClient } from "@/lib/api-client";
import { PASSWORD_MIN_LENGTH } from "@/lib/auth-validation";

export function ChangePasswordDialog() {
	const [open, setOpen] = useState(false);
	const [isLoading, setIsLoading] = useState(false);

	const [currentPassword, setCurrentPassword] = useState("");
	const [newPassword, setNewPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");

	// Logique de validation pour le bouton
	const passwordsMatch = newPassword === confirmPassword;
	const canSubmit =
		currentPassword.length > 0 &&
		newPassword.length >= PASSWORD_MIN_LENGTH &&
		passwordsMatch;

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!canSubmit) return;

		setIsLoading(true);
		try {
			await apiClient.patch("/profiles/password", {
				currentPassword,
				newPassword,
			});

			toast.success("Mot de passe mis à jour.");
			setOpen(false);
			setCurrentPassword("");
			setNewPassword("");
			setConfirmPassword("");
		} catch (error: any) {
			const message = error.response?.data?.message || "Erreur de mise à jour";
			toast.error(message);
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger asChild>
				<Button variant="outline" size="sm" className="gap-2">
					<Lock className="h-4 w-4" /> Modifier le mot de passe
				</Button>
			</DialogTrigger>

			<DialogContent className="sm:max-w-[400px]">
				<form onSubmit={handleSubmit} className="space-y-4">
					<DialogHeader>
						<DialogTitle className="text-lg font-bold">Sécurité</DialogTitle>
						<DialogDescription className="text-xs">
							Modifiez votre mot de passe pour sécuriser votre accès.
						</DialogDescription>
					</DialogHeader>

					<div className="space-y-4 py-2">
						{/* Pas de validation sur l'actuel, juste requis */}
						<div className="space-y-1.5">
							<Label className="text-xs font-semibold text-slate-700">
								Mot de passe actuel
							</Label>
							<PasswordInput
								id="currentPassword"
								required
								value={currentPassword}
								onChange={(e) => setCurrentPassword(e.target.value)}
								className="h-9"
							/>
						</div>

						<Separator />

						<div className="space-y-4">
							{/* Utilisation du composant générique pour le nouveau MDP */}
							<PasswordField
								label="Nouveau mot de passe"
								value={newPassword}
								onChange={setNewPassword}
								showError={newPassword.length > 0}
							/>

							{/* Pour la confirmation, on garde une logique spécifique (match) */}
							<div className="space-y-1.5">
								<Label className="text-xs font-semibold text-slate-700">
									Confirmation
								</Label>
								<PasswordInput
									id="confirmPassword"
									required
									value={confirmPassword}
									onChange={(e) => setConfirmPassword(e.target.value)}
									error={confirmPassword.length > 0 && !passwordsMatch}
									className="h-9"
								/>
								{confirmPassword.length > 0 && !passwordsMatch && (
									<p className="text-[10px] text-red-500 font-medium animate-in fade-in">
										Les mots de passe ne correspondent pas.
									</p>
								)}
							</div>
						</div>
					</div>

					<DialogFooter className="pt-4">
						<Button
							type="submit"
							disabled={!canSubmit || isLoading}
							className="w-full sm:w-auto font-semibold"
						>
							{isLoading ? (
								<Loader2 className="h-4 w-4 animate-spin mr-2" />
							) : null}
							Sauvegarder
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
