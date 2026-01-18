"use client";

import { AlertCircle, Archive, FileText, Plus } from "lucide-react";
import { useCreateProject } from "@/components/dashboard/hooks/useCreateProject";
import { ProjectItem } from "@/components/dashboard/ProjectItem";
import { ProjectListArchived } from "@/components/dashboard/ProjectListArchived";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useProjects } from "@/context/ProjectsContext";

export default function DashboardHub() {
	const { projects, loading } = useProjects();
	const { createProject, isCreating } = useCreateProject();

	return (
		<div className="flex-1 overflow-y-auto bg-slate-50/50 p-6 md:p-8">
			<div className="space-y-8">
				<div className="flex items-center justify-between">
					<div>
						<h2 className="text-3xl font-bold tracking-tight">Bonjour !</h2>
						<p className="text-muted-foreground">
							Voici le résumé de vos expertises.
						</p>
					</div>
					<Button
						loading={isCreating}
						onClick={() => createProject()}
						className="gap-2"
					>
						<Plus className="h-4 w-4" /> Nouvelle expertise
					</Button>
				</div>

				<div className="grid gap-4 md:grid-cols-3">
					<Card>
						<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
							<CardTitle className="text-sm font-medium">
								Total Actifs
							</CardTitle>
							<FileText className="h-4 w-4 text-muted-foreground" />
						</CardHeader>
						<CardContent>
							<div className="text-2xl font-bold">{projects.length}</div>
						</CardContent>
					</Card>
				</div>

				<Tabs defaultValue="active" className="space-y-6">
					<TabsList className="bg-white border">
						<TabsTrigger value="active">Expertises en cours</TabsTrigger>
						<TabsTrigger value="archive" className="gap-2">
							<Archive className="h-3.5 w-3.5" /> Archives
						</TabsTrigger>
					</TabsList>

					<TabsContent value="active">
						<Card>
							<CardHeader>
								<CardTitle>Expertises récentes</CardTitle>
								<CardDescription>
									Vos dernières analyses actives.
								</CardDescription>
							</CardHeader>
							<CardContent>
								{loading ? (
									<p className="text-sm text-muted-foreground">Chargement...</p>
								) : projects.length > 0 ? (
									<div className="space-y-4">
										{projects.map((project) => (
											<ProjectItem key={project.id} project={project} />
										))}
									</div>
								) : (
									<div className="flex flex-col items-center justify-center py-12 text-center border-2 border-dashed rounded-lg">
										<AlertCircle className="h-8 w-8 text-slate-300 mb-2" />
										<p className="text-sm text-slate-500">
											Aucun projet actif.
										</p>
									</div>
								)}
							</CardContent>
						</Card>
					</TabsContent>

					<TabsContent value="archive">
						<ProjectListArchived />
					</TabsContent>
				</Tabs>
			</div>
		</div>
	);
}
