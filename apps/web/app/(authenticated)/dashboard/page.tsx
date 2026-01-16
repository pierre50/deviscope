"use client";

import { AlertCircle, Clock, FileText, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ProjectItem } from "@/components/dashboard/ProjectItem";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { apiClient } from "@/lib/api-client";
import type { Project } from "@/types/project";

export default function DashboardHub() {
	const router = useRouter();
	const [projects, setProjects] = useState<Project[]>([]);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		apiClient
			.get("/projects")
			.then((res: any) => {
				setProjects(res.data || []);
				setLoading(false);
			})
			.catch((err) => {
				console.error(err);
				setProjects([]);
				setLoading(false);
			});
	}, []);

	return (
		<div className="flex-1 overflow-y-auto bg-slate-50/50 p-6 md:p-8">
			<div className="space-y-8">
				<div className="flex items-center justify-between">
					<div>
						<h2 className="text-3xl font-bold tracking-tight">Bonjour !</h2>
						<p className="text-muted-foreground">
							Voici le résumé de vos expertises en cours.
						</p>
					</div>
					<Button
						onClick={() => router.push("/projects/new")}
						className="gap-2"
					>
						<Plus className="h-4 w-4" /> Nouvelle expertise
					</Button>
				</div>

				<div className="grid gap-4 md:grid-cols-3">
					<Card>
						<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
							<CardTitle className="text-sm font-medium">
								Total Expertises
							</CardTitle>
							<FileText className="h-4 w-4 text-muted-foreground" />
						</CardHeader>
						<CardContent>
							<div className="text-2xl font-bold">{projects.length}</div>
						</CardContent>
					</Card>
					<Card>
						<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
							<CardTitle className="text-sm font-medium">En attente</CardTitle>
							<Clock className="h-4 w-4 text-muted-foreground" />
						</CardHeader>
						<CardContent>
							<div className="text-2xl font-bold text-orange-600">
								{projects.filter((p) => p.status === "pending").length}
							</div>
						</CardContent>
					</Card>
				</div>

				<Card>
					<CardHeader>
						<CardTitle>Expertises récentes</CardTitle>
						<CardDescription>
							Vos dernières analyses de devis et diagnostics.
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
									Aucun projet pour le moment.
								</p>
								<Button
									variant="link"
									onClick={() => router.push("/projects/new")}
								>
									Lancer votre première analyse
								</Button>
							</div>
						)}
					</CardContent>
				</Card>
			</div>
		</div>
	);
}
