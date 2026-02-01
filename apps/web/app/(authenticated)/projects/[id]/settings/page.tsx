"use client";

import { Loader2, Save } from "lucide-react";
import React, { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Buttond";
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
	const [name, setName] = useState(project?.name || "");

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
		</div>
	);
}
