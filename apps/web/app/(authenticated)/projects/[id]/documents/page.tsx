"use client";

import { FileText, Filter, Search } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { DocumentGrid } from "@/components/dashboard/DocumentGrid";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useProject } from "@/context/ProjectContext";
import { apiClient } from "@/lib/api-client";

export default function ProjectDocumentsPage() {
	const { project, setProject } = useProject();

	const [searchTerm, setSearchTerm] = useState("");

	const handleDelete = async (fileId: string) => {
		try {
			await apiClient.delete(`/projects/${project?.id}/documents/${fileId}`);

			if (setProject) {
				setProject((prev) => {
					if (!prev) return prev;
					return {
						...prev,
						files: prev.files.filter((f) => f.id !== fileId),
					};
				});
			}

			toast.success("Document supprimé");
		} catch (error) {
			toast.error("Erreur lors de la suppression");
		}
	};

	const filteredFiles = (project?.files || []).filter((f) =>
		f.name.toLowerCase().includes(searchTerm.toLowerCase()),
	);

	return (
		<div className="max-w-7xl mx-auto p-6 space-y-8">
			{/* HEADER NAVIGATION */}
			<div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
				<h1 className="text-3xl font-black text-slate-900 flex items-center gap-3">
					<FileText className="h-8 w-8 text-primary" />
					Documents & Médias
				</h1>
				<p className="text-slate-500 mt-1">
					Gérez vos photos de chantier, devis et expertises techniques.
				</p>
			</div>

			{/* BARRE D'OUTILS / FILTRES */}
			<div className="flex flex-col md:flex-row gap-4 bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
				<div className="relative flex-1">
					<Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
					<Input
						placeholder="Rechercher un document..."
						className="pl-10 bg-slate-50 border-none rounded-xl"
						value={searchTerm}
						onChange={(e) => setSearchTerm(e.target.value)}
					/>
				</div>
				<div className="flex gap-2">
					<Button variant="outline" className="rounded-xl border-slate-200">
						<Filter className="h-4 w-4 mr-2" /> Type
					</Button>
					<Button
						variant="outline"
						className="rounded-xl border-slate-200 text-slate-400"
					>
						Date ↓
					</Button>
				</div>
			</div>

			{/* CONTENU PRINCIPAL */}
			{filteredFiles.length > 0 ? (
				<div className="grid grid-cols-1">
					<DocumentGrid
						files={filteredFiles}
						onDelete={handleDelete}
						columns="grid-cols-1 md:grid-cols-3 lg:grid-cols-4"
					/>
				</div>
			) : (
				<div className="text-center py-20 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
					<div className="bg-white h-16 w-16 rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
						<FileText className="h-8 w-8 text-slate-300" />
					</div>
					<h3 className="font-bold text-slate-800">Aucun document trouvé</h3>
					<p className="text-sm text-slate-500 mt-1">
						{searchTerm
							? "Essayez une autre recherche"
							: "Commencez par ajouter vos premières photos ou devis."}
					</p>
				</div>
			)}
		</div>
	);
}
