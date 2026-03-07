"use client";

import { ArchiveIcon, Search } from "lucide-react";
import { useProjects } from "@/context/ProjectsContext";
import { EmptyState } from "../ui/EmptyState";
import { Typography } from "../ui/Typography";
import { ProjectItem } from "./ProjectItem";

interface ProjectListArchivedProps {
	searchTerm?: string;
}

export function ProjectListArchived({
	searchTerm = "",
}: ProjectListArchivedProps) {
	const { archivedProjects } = useProjects();

	const filtered = archivedProjects.filter((project) =>
		(project.name || "").toLowerCase().includes(searchTerm.toLowerCase()),
	);

	if (!archivedProjects.length) {
		return (
			<EmptyState
				title="Archives vides"
				description="Vous n'avez aucun projet archivé pour le moment."
				icon={ArchiveIcon}
			/>
		);
	}

	return (
		<div className="space-y-6">
			<div className="px-1">
				<Typography variant="h3">
					{archivedProjects.length} projet
					{archivedProjects.length > 1 ? "s" : ""} archivé
					{archivedProjects.length > 1 ? "s" : ""}
				</Typography>
				<Typography variant="sm" color="muted">
					Projets mis de côté. Vous pouvez les restaurer à tout moment.
				</Typography>
			</div>

			{filtered.length > 0 ? (
				<div className="space-y-4">
					{filtered.map((project) => (
						<ProjectItem
							key={project.id}
							project={project}
							showActions={true}
						/>
					))}
				</div>
			) : (
				<EmptyState
					title="Aucun résultat"
					description={`Aucun projet archivé ne correspond à "${searchTerm}".`}
					icon={Search}
				/>
			)}
		</div>
	);
}
