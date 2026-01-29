"use client";

import { Loader2, Save } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { IdentityFields, LocationFields } from "@/components/auth/FormFields";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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

	const handleSave = async (e: React.FormEvent) => {
		e.preventDefault();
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

	return (
		<div className="bg-white border border-slate-100 rounded-md p-8 shadow-sm scroll-mt-40">
			<form onSubmit={handleSave} className="space-y-8">
				<div>
					<h3 className="text-lg font-bold mb-1">Informations personnelles</h3>
					<p className="text-sm text-slate-500 mb-6">
						Ces informations seront utilisées pour vos devis.
					</p>

					<div className="space-y-6">
						<IdentityFields formData={formData} setFormData={setFormData} />
						<LocationFields formData={formData} setFormData={setFormData} />

						<div className="space-y-2">
							<Label className="text-slate-700 font-semibold">
								Email professionnel
							</Label>
							<Input
								value={formData.email}
								readOnly
								className="bg-slate-50 border-slate-200 text-slate-500 rounded-md cursor-not-allowed"
							/>
							<p className="text-[12px] text-slate-400">
								L'email ne peut pas être modifié pour le moment.
							</p>
						</div>
					</div>
				</div>

				<div className="flex justify-end pt-4">
					<Button disabled={isSaving}>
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
