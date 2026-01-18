"use client";

import { AlertTriangle, Loader2, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { toast } from "sonner";
import { DangerZoneAction } from "@/components/dashboard/DangerZoneAction";
import { useUpdateProject } from "@/components/dashboard/hooks/useUpdateProject";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { useProject } from "@/context/ProjectContext";
import { useProjects } from "@/context/ProjectsContext";
import { apiClient } from "@/lib/api-client";

export default function SettingsPage() {
	const router = useRouter();
	const { project, refreshProject, loading: projectLoading } = useProject();
	const { setProjects } = useProjects();
	const { updateProject, isUpdating } = useUpdateProject(project?.id);
	const [name, setName] = useState(project?.name || "");
	const [isSaving, setIsSaving] = useState(false);
	const [isDeleting, setIsDeleting] = useState(false);

	React.useEffect(() => {
		if (project?.name) setName(project.name);
	}, [project]);

	const handleUpdate = async () => {
		if (!name.trim()) {
			return toast.error("Le nom ne peut pas être vide");
		}

		try {
			await updateProject({
				name: name,
				//isManualName: true,
			});
			toast.success("Projet mis à jour");
		} catch (error) {}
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
		<div className="max-w-4xl mx-auto py-8 space-y-10">
			<section className="space-y-1">
				<h2 className="text-2xl font-bold tracking-tight text-slate-900">
					Réglages du projet
				</h2>
				<p className="text-muted-foreground">
					Modifiez les détails de votre analyse ou gérez la visibilité du
					projet.
				</p>
			</section>

			<section className="grid gap-6 p-6 border rounded-xl bg-white shadow-sm">
				<div className="space-y-4">
					<label
						htmlFor="project-name"
						className="text-sm font-semibold text-slate-700"
					>
						Nom du projet
					</label>
					<div className="flex flex-col sm:flex-row gap-3">
						<Input
							id="project-name"
							value={name}
							onChange={(e) => setName(e.target.value)}
							placeholder="Ex: Rénovation Cuisine Lyon"
							className="flex-1"
						/>
						<Button
							loading={isUpdating}
							onClick={handleUpdate}
							className="sm:min-w-[140px]"
						>
							<Save className="mr-2" size={16} />
							Enregistrer
						</Button>
					</div>
					<p className="text-xs text-slate-500 italic">
						L'IA ne renommera plus automatiquement ce projet si vous changez le
						nom manuellement.
					</p>
				</div>
			</section>

			<Separator className="my-2" />

			<section className="space-y-4">
				<div className="flex items-center gap-2 text-red-600">
					<AlertTriangle size={20} />
					<h3 className="text-lg font-bold">Zone de danger</h3>
				</div>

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
			</section>
		</div>
	);
}
