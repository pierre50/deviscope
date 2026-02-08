"use client";

import { Loader2, Save } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { LocationFields } from "@/components/auth/LocationFields";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { useProjects } from "@/context/ProjectsContext";
import { useProject } from "@/context/project/ProjectProvider";

export default function SettingsPage() {
	const {
		project,
		loading: projectLoading,
		updateProject,
		isUpdating,
	} = useProject();

	const { setProjects } = useProjects();

	// On crée un état local qui match la structure attendue par LocationFields
	const [formData, setFormData] = useState({
		name: "",
		zipCode: "",
	});

	// Initialisation
	useEffect(() => {
		if (project) {
			setFormData({
				name: project.name || "",
				zipCode: project.zipCode || "",
			});
		}
	}, [project]);

	const handleUpdate = async () => {
		try {
			const updated = await updateProject({
				name: formData.name.trim(),
				zipCode: formData.zipCode,
				isManualName: true,
			});

			if (updated) {
				setProjects((prev) =>
					prev.map((p) =>
						p.id === updated.id
							? { ...p, name: updated.name, zipCode: updated.zipCode }
							: p,
					),
				);
				toast.success("Paramètres mis à jour");
			}
		} catch (error) {
			toast.error("Erreur lors de la mise à jour");
		}
	};

	if (projectLoading) {
		return (
			<div className="flex h-[450px] items-center justify-center">
				<Loader2 className="animate-spin text-slate-400" size={32} />
			</div>
		);
	}

	return (
		<div className="max-w-3xl mx-auto">
			<section className="p-8 border rounded-xl bg-white shadow-sm space-y-8">
				<div className="space-y-1">
					<h2 className="text-lg font-bold text-slate-900">
						Paramètres du projet
					</h2>
					<p className="text-sm text-slate-500">
						Modifiez les informations générales et la localisation.
					</p>
				</div>

				<div className="space-y-6">
					{/* CHAMP NOM (Géré ici) */}
					<FormField label="Nom du projet">
						<Input
							value={formData.name}
							onChange={(e) =>
								setFormData((prev) => ({ ...prev, name: e.target.value }))
							}
							placeholder="Ex: Rénovation Cuisine Lyon"
							className="h-10"
						/>
					</FormField>

					{/* CHAMPS LOCALISATION (Réutilisation de ton composant) */}
					<LocationFields
						formData={formData}
						setFormData={setFormData}
						errors={null} // Tu peux passer tes erreurs de validation ici si besoin
					/>
				</div>

				<div className="pt-6 border-t flex items-center justify-between gap-4">
					<p className="text-[11px] text-slate-400 italic">
						L'IA ne renommera plus ce projet automatiquement après
						enregistrement.
					</p>
					<Button
						disabled={isUpdating}
						onClick={handleUpdate}
						className="min-w-[140px] font-bold"
					>
						{isUpdating ? (
							<Loader2 className="mr-2 h-4 w-4 animate-spin" />
						) : (
							<Save className="mr-2 h-4 w-4" />
						)}
						Enregistrer
					</Button>
				</div>
			</section>
		</div>
	);
}
