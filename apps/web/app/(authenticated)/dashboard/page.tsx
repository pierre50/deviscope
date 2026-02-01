"use client";

import { AlertCircle, Archive, FileText } from "lucide-react";
import { ProjectItem } from "@/components/dashboard/ProjectItem";
import { ProjectListArchived } from "@/components/dashboard/ProjectListArchived";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/Card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import { useProjects } from "@/context/ProjectsContext";

export default function DashboardHub() {
	const { activeProjects, loading } = useProjects();

	return (
		<div className="space-y-8">
			{/* 1. Les statistiques en ligne (Grid) */}
			<div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
				<Card className="border-none shadow-sm bg-white">
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
							Expertises Actives
						</CardTitle>
						<FileText className="h-4 w-4 text-primary" />
					</CardHeader>
					<CardContent>
						<div className="text-3xl font-black">{activeProjects.length}</div>
					</CardContent>
				</Card>

				{/* On peut imaginer d'autres stats ici plus tard */}
				<Card className="border-none shadow-sm bg-white opacity-50">
					<CardHeader className="pb-2">
						<CardTitle className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
							Économies Détectées
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="text-xl font-bold italic text-slate-400">
							Bientôt...
						</div>
					</CardContent>
				</Card>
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
					<Card className="border-none shadow-sm bg-white overflow-hidden">
						<CardHeader className="border-b border-slate-50 bg-slate-50/30">
							<CardTitle className="text-sm font-bold">
								Analyses récentes
							</CardTitle>
							<CardDescription className="text-xs">
								Gérez et suivez vos expertises en temps réel.
							</CardDescription>
						</CardHeader>
						<CardContent className="p-0">
							{" "}
							{/* P-0 pour que les items touchent les bords */}
							{loading ? (
								<div className="p-8 text-center text-sm text-muted-foreground">
									Chargement...
								</div>
							) : activeProjects.length > 0 ? (
								<div className="divide-y divide-slate-50">
									{activeProjects.map((project) => (
										<div key={project.id} className="p-2">
											<ProjectItem project={project} />
										</div>
									))}
								</div>
							) : (
								<div className="flex flex-col items-center justify-center py-20 text-center">
									<div className="h-16 w-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
										<AlertCircle className="h-8 w-8 text-slate-300" />
									</div>
									<p className="font-bold text-slate-900">Aucun projet actif</p>
									<p className="text-sm text-slate-500 max-w-[200px] mx-auto">
										Commencez par créer votre première expertise technique.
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
	);
}
