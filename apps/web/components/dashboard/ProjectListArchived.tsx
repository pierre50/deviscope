"use client";

import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/Card";
import { useProjects } from "@/context/ProjectsContext";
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
					<div className="py-12 text-center text-muted-foreground text-sm italic">
						Aucun projet dans les archives.
					</div>
				)}
			</CardContent>
		</Card>
	);
}
