"use client";

import { FileText, Search } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { DocumentGrid } from "@/components/dashboard/DocumentGrid";
import { EmptyState } from "@/components/ui/EmptyState";
import { SearchInput } from "@/components/ui/SearchInput";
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
			<SearchInput
				placeholder="Rechercher un document..."
				value={searchTerm}
				onChange={(e) => setSearchTerm(e.target.value)}
				onClear={() => setSearchTerm("")}
			/>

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
