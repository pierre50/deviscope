"use client";

import { useState } from "react";
import { toast } from "sonner";
import { DangerZoneAction } from "@/components/dashboard/DangerZoneAction";
import { Button } from "@/components/ui/Button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/Card";
import { Separator } from "@/components/ui/Separator";
import { Typography } from "@/components/ui/Typography";
import { ChangePasswordDialog } from "@/components/user/ChangePasswordDialog";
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
		<div className="space-y-8">
			<Card>
				<CardHeader>
					<CardTitle>Mot de passe</CardTitle>
					<CardDescription>
						Mettez à jour votre mot de passe pour sécuriser votre compte.
					</CardDescription>
				</CardHeader>
				<CardContent>
					<ChangePasswordDialog />
				</CardContent>
			</Card>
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
