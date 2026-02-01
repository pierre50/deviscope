"use client";

import { Loader2, Lock } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Buttond";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/Dialogd";
import { FormField } from "@/components/ui/FormField";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { Separator } from "@/components/ui/Separator";
import { apiClient } from "@/lib/api-client";
import { PASSWORD_MIN_LENGTH, validatePassword } from "@/lib/auth-validation";

export function ChangePasswordDialog() {
	const [open, setOpen] = useState(false);
	const [isLoading, setIsLoading] = useState(false);

	const [currentPassword, setCurrentPassword] = useState("");
	const [newPassword, setNewPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");

	// Logique de validation
	const passwordError =
		newPassword.length > 0 ? validatePassword(newPassword) : null;
	const passwordsMatch = newPassword === confirmPassword;
	const confirmError =
		confirmPassword.length > 0 && !passwordsMatch
			? "Les mots de passe ne correspondent pas"
			: null;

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
						<DialogDescription className="text-xs text-slate-500">
							Modifiez votre mot de passe pour sécuriser votre accès.
						</DialogDescription>
					</DialogHeader>

					<div className="space-y-4 py-2">
						{/* Champ Actuel - Pas d'erreur complexe ici */}
						<FormField label="Mot de passe actuel">
							<PasswordInput
								id="currentPassword"
								required
								value={currentPassword}
								onChange={(e) => setCurrentPassword(e.target.value)}
								className="h-9"
							/>
						</FormField>

						<Separator className="opacity-50" />

						<div className="space-y-4">
							{/* Nouveau MDP avec FormField générique */}
							<FormField label="Nouveau mot de passe" error={passwordError}>
								<PasswordInput
									id="newPassword"
									required
									value={newPassword}
									onChange={(e) => setNewPassword(e.target.value)}
									error={!!passwordError}
									className="h-9"
								/>
							</FormField>

							{/* Confirmation avec FormField générique */}
							<FormField label="Confirmation" error={confirmError}>
								<PasswordInput
									id="confirmPassword"
									required
									value={confirmPassword}
									onChange={(e) => setConfirmPassword(e.target.value)}
									error={!!confirmError}
									className="h-9"
								/>
							</FormField>
						</div>
					</div>

					<DialogFooter className="pt-2">
						<Button
							type="submit"
							disabled={!canSubmit || isLoading}
							className="w-full sm:w-auto font-bold"
						>
							{isLoading && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
							Sauvegarder
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
