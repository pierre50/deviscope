"use client";

import { Loader2, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { LocationFields } from "@/components/auth/LocationFields";
import { DangerZoneAction } from "@/components/dashboard/DangerZoneAction";
import { Button } from "@/components/ui/Button";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@/components/ui/Card";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Separator } from "@/components/ui/Separator";
import { Typography } from "@/components/ui/Typography";
import { useProjects } from "@/context/ProjectsContext";
import { useProject } from "@/context/project/ProjectProvider";

export default function SettingsPage() {
	const router = useRouter();
	const {
		project,
		loading: projectLoading,
		updateProject,
		isUpdating,
		deleteProject,
		isDeleting,
	} = useProject();

	const { setProjects } = useProjects();

	const [formData, setFormData] = useState({
		name: "",
		zipCode: "",
	});

	const handleDelete = async () => {
		const projectId = project?.id;
		try {
			await deleteProject();
			setProjects((prev) => prev.filter((p) => p.id !== projectId));
			router.push("/dashboard");
		} catch (_error) {
			toast.error("Erreur lors de la suppression du projet");
		}
	};

	const handleUpdate = async () => {
		try {
			const updated = await updateProject({
				name: formData.name.trim(),
				zipCode: formData.zipCode,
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
		} catch (_error) {
			toast.error("Erreur lors de la mise à jour");
		}
	};

	useEffect(() => {
		if (project) {
			setFormData({
				name: project.name || "",
				zipCode: project.zipCode || "",
			});
		}
	}, [project]);

	if (projectLoading) {
		return (
			<div className="flex h-112.5 items-center justify-center">
				<Loader2 className="animate-spin text-muted-foreground" size={32} />
			</div>
		);
	}

	return (
		<div className="max-w-3xl mx-auto space-y-8">
			<Card>
				<CardHeader>
					<CardTitle>Paramètres du projet</CardTitle>
					<CardDescription>
						Modifiez les informations générales et la localisation.
					</CardDescription>
				</CardHeader>
				<CardContent className="flex flex-col gap-4">
					<FormField id="projectName" label="Nom du projet">
						<Input
							id="projectName"
							value={formData.name}
							onChange={(e) =>
								setFormData((prev) => ({ ...prev, name: e.target.value }))
							}
							placeholder="Ex: Rénovation Cuisine Lyon"
						/>
					</FormField>

					<LocationFields
						formData={formData}
						setFormData={setFormData}
						errors={null}
					/>
				</CardContent>
				<CardFooter className="w-full flex items-center justify-between gap-4">
					<Typography variant="sm" italic color="muted">
						L'IA ne renommera plus ce projet automatiquement après
						enregistrement.
					</Typography>
					<Button loading={isUpdating} leftIcon={Save} onClick={handleUpdate}>
						Enregistrer
					</Button>
				</CardFooter>
			</Card>
			<Separator />
			<DangerZoneAction
				title="Supprimer ce projet"
				description="Toutes les analyses, documents et données liés à ce projet seront définitivement effacés."
				buttonText="Supprimer le projet"
				dialogTitle="Confirmer la suppression"
				dialogDescription={`Cette action est irréversible. Toutes les données liées au projet "${project?.name || "Nouveau Projet"}" seront perdues.`}
				confirmationValue={project?.name || "SUPPRIMER"}
				onConfirm={handleDelete}
				isLoading={isDeleting}
			/>
		</div>
	);
}
