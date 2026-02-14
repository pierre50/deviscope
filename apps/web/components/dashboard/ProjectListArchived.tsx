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
import { Typography } from "../ui/Typography";
import { ProjectItem } from "./ProjectItem";

export function ProjectListArchived() {
	const { archivedProjects } = useProjects();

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
				<Typography variant="h3">Archives</Typography>
				<Typography variant="xs" color="muted">
					Projets mis de côté. Vous pouvez les restaurer à tout moment.
				</Typography>
			</div>

			<div className="space-y-4">
				{archivedProjects.map((project) => (
					<ProjectItem key={project.id} project={project} />
				))}
			</div>
		</div>
	);
}
