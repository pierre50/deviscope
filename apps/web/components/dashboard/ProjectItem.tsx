"use client";

import type { ProjectListItem } from "@deviscope/shared";
import { FileText } from "lucide-react";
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
			icon={FileText}
			size="lg"
			isClickable
			onClick={() => router.push(`/projects/${project.id}`)}
		>
			<Typography variant="p" bold className="truncate">
				{project.name || "Nouveau Projet"}
			</Typography>

			<Typography variant="xs" color="muted">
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
