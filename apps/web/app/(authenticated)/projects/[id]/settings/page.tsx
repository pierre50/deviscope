"use client";

import { Loader2, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { toast } from "sonner";
import { DangerZoneAction } from "@/components/dashboard/DangerZoneAction";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Separator } from "@/components/ui/Separator";
import { useProjects } from "@/context/ProjectsContext";
import { useProject } from "@/context/project/ProjectProvider";
import { apiClient } from "@/lib/api-client";

export default function SettingsPage() {
	const router = useRouter();
	const {
		project,
		loading: projectLoading,
		updateProject,
		isUpdating,
	} = useProject();
	const { setProjects } = useProjects();
	const [name, setName] = useState(project?.name || "");
	const [isDeleting, setIsDeleting] = useState(false);

	React.useEffect(() => {
		if (project?.name) setName(project.name);
	}, [project]);

	const handleUpdate = async () => {
		try {
			const updated = await updateProject({
				name: name.trim(),
				isManualName: true,
			});

			if (updated) {
				setProjects((prev) =>
					prev.map((p) =>
						p.id === updated.id
							? {
									...p,
									name: updated.name,
								}
							: p,
					),
				);
				toast.success("Projet mis à jour");
			}
		} catch (error) {
			// L'erreur est probablement déjà gérée dans updateProject ou via toast
		}
	};

	const handleDelete = async () => {
		setIsDeleting(true);
		try {
			await apiClient.delete(`/projects/${project?.id}`);
			setProjects((prev) => prev.filter((p) => p.id !== project?.id));
			toast.success("Projet supprimé");
			router.push("/dashboard");
		} catch (error) {
			toast.error("Échec de la suppression");
			setIsDeleting(false);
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
		<div className="max-w-7xl mx-auto space-y-8">
			<section className="p-6 border rounded-[var(--radius)] bg-white shadow-sm">
				<FormField label="Nom du projet" className="max-w-2xl">
					<div className="flex flex-col sm:flex-row gap-3">
						<Input
							id="project-name"
							value={name}
							onChange={(e) => setName(e.target.value)}
							placeholder="Ex: Rénovation Cuisine Lyon"
							className="flex-1 h-10"
						/>
						<Button
							disabled={isUpdating}
							onClick={handleUpdate}
							className="sm:min-w-[140px] font-semibold"
						>
							{isUpdating ? (
								<Loader2 className="mr-2 h-4 w-4 animate-spin" />
							) : (
								<Save className="mr-2 h-4 w-4" />
							)}
							Enregistrer
						</Button>
					</div>
					<p className="text-[11px] text-slate-500 italic mt-2">
						L'IA ne renommera plus automatiquement ce projet si vous changez le
						nom manuellement.
					</p>
				</FormField>
			</section>

			<Separator className="opacity-50" />

			<DangerZoneAction
				title="Supprimer ce projet"
				description="Toutes les analyses, documents et données liés à ce projet seront définitivement effacés."
				buttonText="Supprimer le projet"
				dialogTitle="Confirmer la suppression"
				dialogDescription={`Cette action est irréversible. Toutes les données liées au projet "${project?.name}" seront perdues.`}
				confirmationValue={project?.name || "SUPPRIMER"}
				onConfirm={handleDelete}
				isLoading={isDeleting}
			/>
		</div>
	);
}
