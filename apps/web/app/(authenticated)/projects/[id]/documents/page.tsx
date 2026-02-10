"use client";

import { FileText, Search } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { DocumentGrid } from "@/components/dashboard/DocumentGrid";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { useProject } from "@/context/project/ProjectProvider";

export default function ProjectDocumentsPage() {
	const { files, refreshFiles, deleteFile } = useProject();

	const [searchTerm, setSearchTerm] = useState("");

	const handleDelete = async (fileId: string) => {
		try {
			await deleteFile(fileId);
			toast.success("Document supprimé");
		} catch (error) {
			toast.error("Erreur lors de la suppression");
			await refreshFiles();
		}
	};

	const filteredFiles = files.filter((f) =>
		f.name.toLowerCase().includes(searchTerm.toLowerCase()),
	);

	return (
		<div className="max-w-7xl mx-auto space-y-8">
			{/* BARRE D'OUTILS / FILTRES */}
			<div className="flex flex-col md:flex-row gap-4 bg-white p-4 rounded-[var(--radius)] shadow-sm border border-slate-100">
				<div className="relative flex-1">
					<Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
					<Input
						placeholder="Rechercher un document..."
						className="pl-10 bg-slate-50 border-none rounded-[var(--radius)]"
						value={searchTerm}
						onChange={(e) => setSearchTerm(e.target.value)}
					/>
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
				<EmptyState
					title={searchTerm ? "Aucun résultat" : "Coffre-fort vide"}
					description={
						searchTerm
							? `Aucun document ne correspond à "${searchTerm}".`
							: "Vous n'avez pas encore ajouté de documents ou de photos à ce projet."
					}
					icon={searchTerm ? Search : FileText}
					className="py-24"
				/>
			)}
		</div>
	);
}
