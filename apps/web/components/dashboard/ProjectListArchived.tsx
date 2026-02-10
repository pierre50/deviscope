"use client";

import { ArchiveIcon } from "lucide-react";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/Card";
import { useProjects } from "@/context/ProjectsContext";
import { EmptyState } from "../ui/EmptyState";
import { ProjectItem } from "./ProjectItem";

export function ProjectListArchived() {
	const { archivedProjects } = useProjects();

	return (
		<Card>
			<CardHeader>
				<CardTitle>Archives</CardTitle>
				<CardDescription>
					Projets mis de côté. Vous pouvez les restaurer à tout moment.
				</CardDescription>
			</CardHeader>
			<CardContent>
				{archivedProjects.length > 0 ? (
					<div className="space-y-4">
						{archivedProjects.map((project) => (
							<div key={project.id} className="relative group">
								<ProjectItem project={project} />
							</div>
						))}
					</div>
				) : (
					<EmptyState
						title="Archives vides"
						description="Vous n'avez aucun projet archivé pour le moment."
						icon={ArchiveIcon} // Ou ton icône préférée
					/>
				)}
			</CardContent>
		</Card>
	);
}
