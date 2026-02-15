"use client";

import { AlertCircle, Archive, FileText } from "lucide-react";
import { ProjectItem } from "@/components/dashboard/ProjectItem";
import { ProjectListArchived } from "@/components/dashboard/ProjectListArchived";
import { Callout } from "@/components/ui/Callout";
import { EmptyState } from "@/components/ui/EmptyState";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import { Typography } from "@/components/ui/Typography";
import { useProjects } from "@/context/ProjectsContext";

export default function DashboardHub() {
	const { activeProjects, loading } = useProjects();

	return (
		<div className="space-y-8">
			{/* 1. Les statistiques en ligne (Grid) */}
			<div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
				<Callout icon={FileText} iconVariant="primary">
					<Typography variant="p">Expertises Actives</Typography>
					<Typography variant="h2" color="primary" className="mt-1">
						{activeProjects.length}
					</Typography>
				</Callout>
			</div>

			{/* 2. La section principale avec les onglets */}
			<Tabs defaultValue="active" className="space-y-6">
				<div className="flex items-center justify-between">
					<TabsList className="bg-slate-200/50 p-1">
						<TabsTrigger
							value="active"
							className="text-xs font-bold uppercase tracking-tight data-[state=active]:bg-white data-[state=active]:shadow-sm"
						>
							En cours
						</TabsTrigger>
						<TabsTrigger
							value="archive"
							className="text-xs font-bold uppercase tracking-tight gap-2 data-[state=active]:bg-white data-[state=active]:shadow-sm"
						>
							<Archive className="h-3 w-3" /> Archives
						</TabsTrigger>
					</TabsList>
				</div>

				<TabsContent value="active" className="mt-0 border-none outline-none">
					<div className="space-y-6">
						<div className="px-1">
							<Typography variant="h3">Analyses récentes</Typography>
							<Typography variant="xs" color="muted">
								Gérez et suivez vos expertises en temps réel.
							</Typography>
						</div>
						{loading ? (
							<Typography color="muted" className="p-8 text-center">
								Chargement...
							</Typography>
						) : activeProjects.length > 0 ? (
							<div className="space-y-4">
								{activeProjects.map((project) => (
									<ProjectItem key={project.id} project={project} />
								))}
							</div>
						) : (
							<EmptyState
								icon={AlertCircle}
								title="Aucun projet actif"
								description="Commencez par créer votre première expertise technique."
							/>
						)}
					</div>
				</TabsContent>

				<TabsContent value="archive">
					<ProjectListArchived />
				</TabsContent>
			</Tabs>
		</div>
	);
}
