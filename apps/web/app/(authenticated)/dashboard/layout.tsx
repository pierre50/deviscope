"use client";

import { Plus } from "lucide-react";
import type React from "react";
import { useCreateProject } from "@/components/dashboard/hooks/useCreateProject";
import { Button } from "@/components/ui/button";
import { NavHeader } from "@/components/ui/nav-header";
import { useUser } from "@/context/UserContext";

export default function DashboardLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	const { profile } = useUser();
	const { createProject, isCreating } = useCreateProject();

	return (
		<div className="flex flex-col min-h-screen bg-slate-50/50">
			<NavHeader
				title="Tableau de Bord"
				subtitle={`Bienvenue, ${profile?.firstName || "Expert"}`}
				actions={
					<div className="flex items-center gap-3">
						<Button
							loading={isCreating}
							onClick={() => createProject()}
							className="gap-2 bg-primary font-bold uppercase text-xs"
						>
							<Plus className="h-4 w-4" /> Nouvelle expertise
						</Button>
					</div>
				}
			/>

			<main className="flex-1 max-w-5xl w-full mx-auto p-6 animate-in fade-in duration-300">
				{children}
			</main>
		</div>
	);
}
