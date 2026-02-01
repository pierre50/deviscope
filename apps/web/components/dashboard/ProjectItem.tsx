"use client";

import type { ProjectListItem } from "@deviscope/shared";
import { ChevronRight, FileText } from "lucide-react";
import { useRouter } from "next/navigation";

interface ProjectItemProps {
	project: ProjectListItem;
}

export const ProjectItem = ({ project }: ProjectItemProps) => {
	const router = useRouter();

	return (
		<button
			type="button"
			onClick={() => router.push(`/projects/${project.id}`)}
			className="w-full flex items-center justify-between p-4 border rounded-[var(--radius)] hover:bg-slate-50 hover:border-slate-300 transition-all duration-200 group text-left bg-white shadow-sm"
		>
			<div className="flex items-center gap-4">
				<div className="p-2.5 bg-primary/10 rounded-[var(--radius)] group-hover:bg-primary/10 transition-colors shrink-0">
					<FileText className="h-5 w-5 text-primary" />
				</div>
				<div>
					<h4 className="font-semibold text-sm text-gray-900 leading-none mb-1">
						{project.name || "Nouveau Projet"}
					</h4>
					<p className="text-xs text-muted-foreground">
						Créé le{" "}
						{new Date(project.createdAt).toLocaleDateString("fr-FR", {
							day: "numeric",
							month: "long",
							year: "numeric",
						})}
					</p>
				</div>
			</div>

			<div className="flex items-center gap-2">
				{project.status === "pending" && (
					<span className="text-[10px] font-bold uppercase tracking-wider bg-orange-100 text-orange-700 px-2 py-1 rounded-[var(--radius)]">
						En attente
					</span>
				)}
				<ChevronRight className="h-4 w-4 text-slate-300 group-hover:text-slate-500 group-hover:translate-x-0.5 transition-all" />
			</div>
		</button>
	);
};
