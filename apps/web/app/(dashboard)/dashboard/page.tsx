"use client";

import { AlertCircle, ChevronRight, Clock, FileText, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { apiClient } from "@/lib/api-client";

export default function DashboardHub() {
	const router = useRouter();
	const [projects, setProjects] = useState<any[]>([]);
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
		<div className="space-y-8">
			{/* Header avec action principale */}
			<div className="flex items-center justify-between">
				<div>
					<h2 className="text-3xl font-bold tracking-tight">Bonjour !</h2>
					<p className="text-muted-foreground">
						Voici le résumé de vos expertises en cours.
					</p>
				</div>
				<Button onClick={() => router.push("/dashboard/new")} className="gap-2">
					<Plus className="h-4 w-4" /> Nouvelle expertise
				</Button>
			</div>

			{/* Statistiques rapides */}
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

			{/* Liste des projets récents */}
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
								<div
									key={project.id}
									onClick={() =>
										router.push(`/dashboard/projects/${project.id}`)
									}
									className="flex items-center justify-between p-4 border rounded-lg hover:bg-slate-50 cursor-pointer transition-colors"
								>
									<div className="flex items-center gap-4">
										<div className="p-2 bg-blue-100 rounded-full">
											<FileText className="h-4 w-4 text-blue-600" />
										</div>
										<div>
											<p className="font-medium text-sm">{project.category}</p>
											<p className="text-xs text-muted-foreground">
												Créé le{" "}
												{new Date(project.created_at).toLocaleDateString()}
											</p>
										</div>
									</div>
									<ChevronRight className="h-4 w-4 text-slate-400" />
								</div>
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
								onClick={() => router.push("/dashboard/new")}
							>
								Lancer votre première analyse
							</Button>
						</div>
					)}
				</CardContent>
			</Card>
		</div>
	);
}
