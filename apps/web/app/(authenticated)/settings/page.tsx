"use client";

import { Loader2, Save } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { IdentityFields } from "@/components/auth/IdentifyFields";
import { LocationFields } from "@/components/auth/LocationFields";
import { Button } from "@/components/ui/Buttond";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { useUser } from "@/context/UserContext";
import { apiClient } from "@/lib/api-client";

export default function ProfileSettingsPage() {
	const { profile, setProfile } = useUser();
	const [isSaving, setIsSaving] = useState(false);

	const [formData, setFormData] = useState({
		email: "",
		firstName: "",
		lastName: "",
		zipCode: "",
		region: "",
	});

	const isFormValid = useMemo(() => {
		return (
			formData.firstName.trim().length > 0 &&
			formData.lastName.trim().length > 0 &&
			formData.zipCode.length === 5 &&
			formData.region.length > 0
		);
	}, [formData]);

	const hasChanged = useMemo(() => {
		if (!profile) return false;
		return (
			formData.firstName !== (profile.firstName || "") ||
			formData.lastName !== (profile.lastName || "") ||
			formData.zipCode !== (profile.zipCode || "")
		);
	}, [formData, profile]);

	useEffect(() => {
		if (profile) {
			setFormData({
				email: profile.email || "",
				firstName: profile.firstName || "",
				lastName: profile.lastName || "",
				zipCode: profile.zipCode || "",
				region: profile.region || "",
			});
		}
	}, [profile]);

	const handleSave = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!isFormValid) return;

		setIsSaving(true);
		try {
			const res = await apiClient.patch("/profiles/me", formData);
			setProfile(res.data);
			toast.success("Profil mis à jour !");
		} catch (err) {
			toast.error("Erreur lors de la sauvegarde");
		} finally {
			setIsSaving(false);
		}
	};

	return (
		<div className="bg-white border border-slate-100 rounded-[var(--radius)] p-8 shadow-sm scroll-mt-40">
			<form onSubmit={handleSave} className="space-y-8">
				<div>
					<h3 className="text-lg font-bold mb-1 text-slate-900">
						Informations personnelles
					</h3>
					<p className="text-sm text-slate-500 mb-6">
						Ces informations seront utilisées pour vos devis.
					</p>

					<div className="space-y-6">
						<IdentityFields formData={formData} setFormData={setFormData} />
						<LocationFields formData={formData} setFormData={setFormData} />

						<FormField label="Email professionnel">
							<Input
								value={formData.email}
								readOnly
								className="bg-slate-50 border-slate-200 text-slate-500 rounded-[var(--radius)] cursor-not-allowed h-9"
							/>
							<p className="text-[11px] text-slate-400 italic mt-1">
								L'email ne peut pas être modifié pour le moment.
							</p>
						</FormField>
					</div>
				</div>

				<div className="flex justify-end pt-4 border-t border-slate-50">
					<Button
						type="submit"
						// Désactivé si : chargement en cours OU formulaire invalide OU aucune modif
						disabled={isSaving || !isFormValid || !hasChanged}
						className="font-bold px-6"
					>
						{isSaving ? (
							<Loader2 className="mr-2 h-4 w-4 animate-spin" />
						) : (
							<Save className="mr-2 h-4 w-4" />
						)}
						Enregistrer les modifications
					</Button>
				</div>
			</form>
		</div>
	);
}
