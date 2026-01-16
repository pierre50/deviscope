"use client";

import { AlertTriangle, Loader2, Save, Trash2, Undo2 } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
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
import { Separator } from "@/components/ui/separator";
import { useProject } from "@/context/ProjectContext";
import { useProjects } from "@/context/ProjectsContext";
import { apiClient } from "@/lib/api-client";

export default function SettingsPage() {
	const router = useRouter();
	const { project, refreshProject, loading: projectLoading } = useProject();

	const { refreshProjects } = useProjects();
	const [name, setName] = useState(project?.name || "");
	const [isSaving, setIsSaving] = useState(false);

	React.useEffect(() => {
		if (project?.name) setName(project.name);
	}, [project]);

	const handleUpdate = async () => {
		if (!name.trim()) return toast.error("Le nom ne peut pas être vide");

		setIsSaving(true);
		try {
			await apiClient.patch(`/projects/${project?.id}`, {
				name: name,
				isManualName: true,
			});

			await refreshProject();
			toast.success("Projet mis à jour avec succès");
		} catch (error) {
			toast.error("Erreur lors de la mise à jour");
		} finally {
			setIsSaving(false);
		}
	};

	const handleDelete = async () => {
		try {
			await apiClient.delete(`/projects/${project?.id}`);
			refreshProjects();
			toast.success("Projet supprimé");
			router.push("/dashboard");
		} catch (error) {
			toast.error("Échec de la suppression");
		}
	};

	if (projectLoading)
		return (
			<div className="p-8">
				<Loader2 className="animate-spin" />
			</div>
		);

	return (
		<div>
			<section className="space-y-6">
				<div>
					<h2 className="text-2xl font-bold tracking-tight">
						Réglages du projet
					</h2>
					<p className="text-muted-foreground">
						Modifiez les détails de votre analyse ou gérez la visibilité du
						projet.
					</p>
				</div>

				<div className="grid gap-4 p-6 border rounded-xl bg-white shadow-sm">
					<div className="space-y-2">
						<label htmlFor="project-name" className="text-sm font-semibold">
							Nom du projet
						</label>
						<div className="flex gap-3">
							<Input
								id="project-name"
								value={name}
								onChange={(e) => setName(e.target.value)}
								placeholder="Ex: Rénovation Cuisine Lyon"
								className="flex-1"
							/>
							<Button
								onClick={handleUpdate}
								disabled={isSaving || name === project?.name}
								className="min-w-[120px]"
							>
								{isSaving ? (
									<Loader2 className="animate-spin mr-2" size={16} />
								) : (
									<Save className="mr-2" size={16} />
								)}
								Enregistrer
							</Button>
						</div>
						<p className="text-[12px] text-slate-500">
							L'IA ne renommera plus automatiquement ce projet si vous changez
							le nom manuellement.
						</p>
					</div>
				</div>
			</section>

			<Separator />

			<section className="space-y-4">
				<div className="flex items-center gap-2 text-red-600">
					<AlertTriangle size={20} />
					<h3 className="text-lg font-bold">Zone de danger</h3>
				</div>

				<div className="p-6 border border-red-200 bg-red-50/50 rounded-xl flex items-center justify-between">
					<div className="space-y-1">
						<p className="font-semibold text-red-900">Supprimer ce projet</p>
						<p className="text-sm text-red-700/80">
							Supprime définitivement les documents, l'historique du chat et les
							comparaisons.
						</p>
					</div>

					<AlertDialog>
						<AlertDialogTrigger asChild>
							<Button variant="destructive" className="gap-2">
								<Trash2 size={16} />
								Supprimer
							</Button>
						</AlertDialogTrigger>
						<AlertDialogContent>
							<AlertDialogHeader>
								<AlertDialogTitle>Êtes-vous vraiment sûr ?</AlertDialogTitle>
								<AlertDialogDescription>
									Cette action est irréversible. Toutes les données de{" "}
									<strong>{project?.name}</strong> seront perdues.
								</AlertDialogDescription>
							</AlertDialogHeader>
							<AlertDialogFooter>
								<AlertDialogCancel>Annuler</AlertDialogCancel>
								<AlertDialogAction
									onClick={handleDelete}
									className="bg-red-600 hover:bg-red-700 text-white"
								>
									Oui, supprimer
								</AlertDialogAction>
							</AlertDialogFooter>
						</AlertDialogContent>
					</AlertDialog>
				</div>
			</section>

			<Button
				variant="ghost"
				onClick={() => router.back()}
				className="text-slate-500"
			>
				<Undo2 size={16} className="mr-2" /> Retour
			</Button>
		</div>
	);
}
