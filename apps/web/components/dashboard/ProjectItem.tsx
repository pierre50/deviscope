"use client";

import type { ProjectListItem } from "@deviscope/shared";
import { Archive, FileText } from "lucide-react";
import { useRouter } from "next/navigation";
import { Callout } from "../ui/Callout";
import { Typography } from "../ui/Typography";

interface ProjectItemProps {
	project: ProjectListItem;
}

export const ProjectItem = ({ project }: ProjectItemProps) => {
	const router = useRouter();
	return (
		<Callout
			icon={project.status === "archived" ? Archive : FileText}
			isClickable
			onClick={() => router.push(`/projects/${project.id}`)}
		>
			<Typography variant="p" bold className="truncate">
				{project.name || "Nouveau Projet"}
			</Typography>

			<Typography variant="sm" color="muted">
				Créé le{" "}
				{new Date(project.createdAt).toLocaleDateString("fr-FR", {
					day: "numeric",
					month: "long",
					year: "numeric",
				})}
			</Typography>
		</Callout>
	);
};
