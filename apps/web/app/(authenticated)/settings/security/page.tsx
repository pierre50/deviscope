"use client";

import { AlertTriangle, Loader2, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useUser } from "@/context/UserContext";
import { apiClient } from "@/lib/api-client";

export default function SecuritySettingsPage() {
	const { profile } = useUser();
	const [isDeleting, setIsDeleting] = useState(false);
	const [confirmEmail, setConfirmEmail] = useState("");
	const userEmail = profile?.email;

	const handleDeleteAccount = async () => {
		setIsDeleting(true);
		try {
			await apiClient.delete("/auth/me");
			toast.success("Compte supprimé avec succès");
			window.location.href = "/";
		} catch (error) {
			toast.error("Erreur lors de la suppression du compte");
		} finally {
			setIsDeleting(false);
		}
	};

	return (
		<div className="space-y-12">
			<section className="space-y-4">
				<h3 className="text-lg font-bold">Mot de passe</h3>
				<p className="text-sm text-slate-500">
					Mettez à jour votre mot de passe pour sécuriser votre compte.
				</p>
				<Button variant="outline">Modifier le mot de passe</Button>
			</section>

			<div className="h-[1px] bg-slate-100" />

			<section className="space-y-4">
				<div className="flex items-center gap-2 text-red-600">
					<AlertTriangle size={20} />
					<h3 className="text-lg font-bold">Zone de danger</h3>
				</div>

				<div className="p-6 border border-red-100 bg-red-50/50 rounded-xl flex items-center justify-between">
					<div className="space-y-1">
						<p className="font-semibold text-red-900">Supprimer mon compte</p>
						<p className="text-sm text-red-700/80">
							Cette action est définitive. Vous perdrez l'accès à tous vos
							projets et documents.
						</p>
					</div>

					<AlertDialog>
						<AlertDialogTrigger asChild>
							<Button variant="destructive" className="gap-2">
								<Trash2 size={16} />
								Supprimer mon compte
							</Button>
						</AlertDialogTrigger>
						<AlertDialogContent>
							<AlertDialogHeader>
								<AlertDialogTitle>
									Suppression définitive du compte
								</AlertDialogTitle>
								<AlertDialogDescription className="space-y-4">
									<p>
										Êtes-vous sûr ? Cette action supprimera votre profil expert,
										vos devis analysés et vos crédits restants.
									</p>
									<div className="bg-slate-100 p-3 rounded-lg text-slate-700 text-sm">
										Veuillez saisir votre email <strong>{userEmail}</strong>{" "}
										pour confirmer.
									</div>
									<div className="space-y-2">
										<Label htmlFor="confirm-email">Email de confirmation</Label>
										<Input
											id="confirm-email"
											value={confirmEmail}
											onChange={(e) => setConfirmEmail(e.target.value)}
											placeholder={userEmail}
										/>
									</div>
								</AlertDialogDescription>
							</AlertDialogHeader>
							<AlertDialogFooter>
								<AlertDialogCancel onClick={() => setConfirmEmail("")}>
									Annuler
								</AlertDialogCancel>
								<AlertDialogAction
									disabled={confirmEmail !== userEmail || isDeleting}
									onClick={handleDeleteAccount}
									className="bg-red-600 hover:bg-red-700 text-white"
								>
									{isDeleting && (
										<Loader2 className="mr-2 h-4 w-4 animate-spin" />
									)}
									Supprimer définitivement
								</AlertDialogAction>
							</AlertDialogFooter>
						</AlertDialogContent>
					</AlertDialog>
				</div>
			</section>
		</div>
	);
}
