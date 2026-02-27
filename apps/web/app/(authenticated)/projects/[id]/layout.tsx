"use client";

import {
	AlertCircle,
	Archive,
	Files,
	MessageSquare,
	Settings,
} from "lucide-react";
import { usePathname } from "next/navigation";
import type React from "react";
import { use } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { NavHeader } from "@/components/ui/NavHeader";
import { useProjects } from "@/context/ProjectsContext";
import { ProjectProvider, useProject } from "@/context/project/ProjectProvider";
import { UIProvider } from "@/context/UIContext";

function ProjectSkeleton() {
	return (
		<div className="animate-pulse h-full">
			<div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-104px)] lg:h-[calc(100vh-160px)]">
				<div className="col-span-12 lg:col-span-8 h-full bg-slate-200 rounded-none lg:rounded-[var(--radius)]" />
				<div className="hidden lg:block lg:col-span-4 h-full bg-slate-200 rounded-[var(--radius)]" />
			</div>
		</div>
	);
}

function ProjectLayoutContent({
	children,
	projectId,
}: {
	children: React.ReactNode;
	projectId: string;
}) {
	const pathname = usePathname();
	const { project, loading, updateProject, isUpdating } = useProject();
	const { setProjects } = useProjects();
	const isChatPage = pathname === `/projects/${projectId}`;

	const isArchived = project?.status === "archived";

	const handleToggleArchive = async () => {
		try {
			const newStatus = isArchived ? "pending" : "archived";
			const updated = await updateProject({ status: newStatus });
			setProjects((prev) =>
				prev.map((p) =>
					p.id === updated.id
						? {
								id: updated.id,
								name: updated.name,
								status: updated.status,
								createdAt: updated.createdAt,
							}
						: p,
				),
			);
			toast.success(isArchived ? "Projet restauré" : "Projet archivé");
		} catch (err) {}
	};

	const tabs = [
		{
			name: "Chat AI",
			href: `/projects/${projectId}`,
			icon: MessageSquare,
			active: pathname === `/projects/${projectId}`,
		},
		{
			name: "Expertise & Devis",
			href: `/projects/${projectId}/expertise`,
			icon: Files,
			active: pathname === `/projects/${projectId}/expertise`,
		},
		{
			name: "Documents",
			href: `/projects/${projectId}/documents`,
			icon: Archive,
			active: pathname === `/projects/${projectId}/documents`,
		},
		{
			name: "Réglages",
			href: `/projects/${projectId}/settings`,
			icon: Settings,
			active: pathname === `/projects/${projectId}/settings`,
		},
	];

	if (!project && !loading) {
		return (
			<div className="flex flex-col min-h-screen bg-slate-50/50">
				<main className="flex-1 max-w-7xl w-full mx-auto p-6">
					<EmptyState
						icon={AlertCircle}
						title="Projet introuvable"
						description="Ce projet n'existe pas ou vous n'y avez pas accès."
					/>
				</main>
			</div>
		);
	}

	return (
		<div className="flex flex-col min-h-screen bg-slate-50/50">
			<NavHeader
				title={
					<>
						{project?.name || "Nouveau Projet"}
						{isArchived && <Badge>Archivé</Badge>}
					</>
				}
				subtitle={`ID: ${projectId.slice(0, 8)}`}
				loading={loading}
				tabs={tabs}
				actions={
					<div className="flex items-center gap-2">
						<Button
							variant="outline"
							onClick={handleToggleArchive}
							loading={isUpdating}
							leftIcon={Archive}
							className="px-2 sm:px-4"
						>
							<span className="hidden sm:inline">
								{isArchived ? "Désarchiver" : "Archiver"}
							</span>
						</Button>
					</div>
				}
			/>

			<main
				className={`flex-1 max-w-7xl w-full mx-auto 
                    ${isArchived ? "opacity-90" : ""} 
                    ${isChatPage ? "p-0 lg:p-6" : "p-6"}`}
			>
				{isArchived && (
					<div className="mb-6 p-3 bg-amber-50 border border-amber-200 rounded-[var(--radius)] flex items-center justify-between text-amber-800 text-sm">
						<div className="flex items-center gap-3">
							<Archive className="h-4 w-4" />
							Ce projet est archivé. Vous pouvez consulter les données mais les
							modifications sont limitées.
						</div>
					</div>
				)}

				{loading ? <ProjectSkeleton /> : children}
			</main>
		</div>
	);
}

export default function ProjectLayout({
	children,
	params,
}: {
	children: React.ReactNode;
	params: Promise<{ id: string }>;
}) {
	const resolvedParams = use(params);

	return (
		<ProjectProvider projectId={resolvedParams.id}>
			<UIProvider>
				<ProjectLayoutContent projectId={resolvedParams.id}>
					{children}
				</ProjectLayoutContent>
			</UIProvider>
		</ProjectProvider>
	);
}
