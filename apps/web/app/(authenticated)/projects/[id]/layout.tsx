"use client";

import { Archive, Files, Loader2, MessageSquare, Settings } from "lucide-react";
import { usePathname } from "next/navigation";
import type React from "react";
import { use } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/Badged";
import { Button } from "@/components/ui/Buttond";
import { NavHeader } from "@/components/ui/NavHeader";
import { useProjects } from "@/context/ProjectsContext";
import { ProjectProvider, useProject } from "@/context/project/ProjectProvider";

function ProjectSkeleton() {
	return (
		<div className="space-y-6 animate-pulse">
			<div className="h-8 bg-slate-200 rounded w-1/4" />
			<div className="grid grid-cols-12 gap-6">
				<div className="col-span-8 h-[500px] bg-slate-200 rounded-[var(--radius)]" />
				<div className="col-span-4 h-[500px] bg-slate-200 rounded-[var(--radius)]" />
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

	return (
		<div className="flex flex-col min-h-screen bg-slate-50/50">
			<NavHeader
				title={
					<div className="flex items-center gap-2">
						{project?.name || "Nouveau Projet"}
						{isArchived && (
							<Badge
								variant="secondary"
								className="gap-1 bg-amber-100 text-amber-700 hover:bg-amber-100 border-amber-200"
							>
								<Archive className="h-3 w-3" />
								Archivé
							</Badge>
						)}
					</div>
				}
				subtitle={`ID: ${projectId.slice(0, 8)}`}
				backHref="/dashboard"
				loading={loading}
				tabs={tabs}
				actions={
					<div className="flex items-center gap-2">
						<Button
							variant="outline"
							size="sm"
							onClick={handleToggleArchive}
							disabled={isUpdating}
						>
							{isUpdating ? (
								<Loader2 className="h-4 w-4 animate-spin mr-2" />
							) : (
								<Archive className="h-4 w-4 mr-2" />
							)}
							{isArchived ? "Désarchiver" : "Archiver"}
						</Button>
						{/*!isArchived && <Button size="sm">Partager</Button>*/}
					</div>
				}
			/>

			<main
				className={`flex-1 max-w-7xl w-full mx-auto p-6 ${isArchived ? "opacity-90" : ""}`}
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
			<ProjectLayoutContent projectId={resolvedParams.id}>
				{children}
			</ProjectLayoutContent>
		</ProjectProvider>
	);
}
