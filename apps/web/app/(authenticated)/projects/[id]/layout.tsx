"use client";

import { ChevronLeft, Files, MessageSquare, Settings } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type React from "react";
import { use } from "react";
import { Button } from "@/components/ui/button";
import { NavHeader } from "@/components/ui/nav-header";
import { ProjectProvider, useProject } from "@/context/ProjectContext";

function ProjectLayoutContent({
	children,
	projectId,
}: {
	children: React.ReactNode;
	projectId: string;
}) {
	const pathname = usePathname();
	const { project, loading } = useProject();

	const tabs = [
		{
			name: "Chat AI",
			href: `/projects/${projectId}`,
			icon: MessageSquare,
			active: pathname === `/projects/${projectId}`,
		},
		{
			name: "Documents",
			href: `/projects/${projectId}/documents`,
			icon: Files,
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
				title={project?.name}
				subtitle={`ID: ${projectId.slice(0, 8)}`}
				backHref="/dashboard"
				loading={loading}
				tabs={tabs}
				actions={<Button size="sm">Partager</Button>}
			/>

			<main className="flex-1 max-w-7xl w-full mx-auto p-6">{children}</main>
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
