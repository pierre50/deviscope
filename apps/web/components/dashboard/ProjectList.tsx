"use client";

import { ChevronRight, Loader2 } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import {
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
} from "@/components/ui/Sidebard";
import { useProjects } from "@/context/ProjectsContext";

export function ProjectList() {
	const pathname = usePathname();

	const { activeProjects, loading, refreshProjects } = useProjects();

	useEffect(() => {
		if (activeProjects.length === 0) {
			refreshProjects();
		}
	}, [refreshProjects, activeProjects.length]);

	if (loading) {
		return (
			<div className="flex items-center justify-center py-4">
				<Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
			</div>
		);
	}

	if (activeProjects.length === 0) {
		return (
			<div className="px-4 py-2 text-[10px] text-muted-foreground italic">
				Aucun projet récent
			</div>
		);
	}

	return (
		<SidebarMenu className="px-2">
			{activeProjects.map((project) => {
				const isActive = pathname.includes(project.id);
				return (
					<SidebarMenuItem key={project.id}>
						<SidebarMenuButton asChild isActive={isActive}>
							<Link
								href={`/projects/${project.id}`}
								className="flex items-center justify-between group-data-[collapsible=icon]:justify-center"
							>
								<div className="flex items-center gap-2 overflow-hidden group-data-[collapsible=icon]:hidden">
									<div
										className={`h-1.5 w-1.5 rounded-full shrink-0 ${isActive ? "bg-primary" : "bg-slate-300"}`}
									/>
									<span className="truncate text-xs">
										{project.name || "Nouveau Projet"}
									</span>
								</div>
								<ChevronRight
									className={`h-3 w-3 shrink-0 transition-transform ${isActive ? "rotate-90 opacity-100" : "opacity-50"}`}
								/>
							</Link>
						</SidebarMenuButton>
					</SidebarMenuItem>
				);
			})}
		</SidebarMenu>
	);
}
