"use client";

import { useState } from "react";
import { toast } from "sonner";
import { DangerZoneAction } from "@/components/dashboard/DangerZoneAction";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useUser } from "@/context/UserContext";
import { apiClient } from "@/lib/api-client";

export default function SecuritySettingsPage() {
	const { profile } = useUser();
	const [isDeleting, setIsDeleting] = useState(false);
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
		<div className="bg-white border border-slate-100 rounded-md p-8 shadow-sm">
			<section className="space-y-4">
				<h3 className="text-lg font-bold">Mot de passe</h3>
				<p className="text-sm text-slate-500">
					Mettez à jour votre mot de passe pour sécuriser votre compte.
				</p>
				<Button variant="outline">Modifier le mot de passe</Button>
			</section>
			<Separator />
			{userEmail && (
				<DangerZoneAction
					title="Supprimer mon compte"
					description="Cette action est définitive. Vous perdrez l'accès à tous vos projets et documents."
					buttonText="Supprimer mon compte"
					dialogTitle="Suppression définitive du compte"
					dialogDescription="Êtes-vous sûr ? Cette action supprimera votre profil expert, vos devis analysés et vos crédits restants."
					confirmationValue={userEmail}
					onConfirm={handleDeleteAccount}
					isLoading={isDeleting}
				/>
			)}
		</div>
	);
}
