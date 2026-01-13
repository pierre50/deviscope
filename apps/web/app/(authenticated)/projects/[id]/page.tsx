"use client";

import { AlertCircle, FileText, Loader2, PlusCircle } from "lucide-react";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { ConversationalForm } from "@/components/dashboard/conversationalForm/conversational-form";
import { DocumentGrid } from "@/components/dashboard/document-grid";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { apiClient } from "@/lib/api-client";
import type { Project, ProjectFile } from "@/types/project";

export default function ProjectPage() {
	const params = useParams();
	const formRef = useRef<any>(null);
	const [project, setProject] = useState<Project>();
	const [loading, setLoading] = useState(true);
	const [files, setFiles] = useState<ProjectFile[]>([]);

	const handleManualUpload = (file: ProjectFile) => {
		if (formRef.current) {
			formRef.current.notifyExternalUpload(file);
		}
	};

	useEffect(() => {
		const fetchProject = async () => {
			try {
				const res = await apiClient.get(`/projects/${params.id}`);

				const projectData = res.data;
				setProject(projectData);
				setFiles(projectData.files || []);
			} catch (error) {
				console.error("Erreur fetch projet:", error);
				toast.error("Impossible de charger le projet");
			} finally {
				setLoading(false);
			}
		};

		if (params.id) {
			fetchProject();
		}
	}, [params.id]);

	if (loading) {
		return (
			<div className="flex flex-col items-center justify-center h-[calc(100vh-200px)] gap-4">
				<Loader2 className="h-8 w-8 animate-spin text-blue-600" />
				<p className="text-muted-foreground animate-pulse">
					Chargement de votre expertise...
				</p>
			</div>
		);
	}

	if (!project) {
		return (
			<div className="flex flex-col items-center justify-center h-[calc(100vh-200px)] text-center">
				<AlertCircle className="h-10 w-10 text-red-500 mb-4" />
				<h2 className="text-xl font-bold">Projet introuvable</h2>
				<p className="text-muted-foreground">
					Ce projet n'existe pas ou vous n'y avez pas accès.
				</p>
			</div>
		);
	}

	return (
		<div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-140px)]">
			<div className="lg:col-span-7 flex flex-col min-h-0">
				<ConversationalForm
					ref={formRef}
					projectId={project.id}
					files={files}
					setFiles={setFiles}
					initialData={project}
				/>
			</div>

			<div className="lg:col-span-5 flex flex-col gap-4 overflow-y-auto pr-2">
				{files.length === 0 ? (
					<Card className="border-dashed bg-slate-50/50">
						<CardHeader>
							<CardTitle className="text-sm text-muted-foreground flex items-center gap-2">
								<PlusCircle className="h-4 w-4" />
								Synthèse du projet
							</CardTitle>
						</CardHeader>
						<CardContent className="text-center py-10">
							<FileText className="h-10 w-10 text-slate-300 mx-auto mb-3" />
							<p className="text-sm text-slate-500">
								Envoyez votre premier devis dans le chat <br />
								pour lancer l'analyse automatique.
							</p>
						</CardContent>
					</Card>
				) : (
					<Card className="border-blue-100 shadow-sm">
						<CardHeader className="pb-2">
							<CardTitle className="text-lg">Expertise Live</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="text-2xl font-bold text-blue-600 mb-4">
								{project.totalAmount || "0 €"} HT
							</div>
							<div className="space-y-2">{/* Tes stats ici */}</div>
						</CardContent>
					</Card>
				)}

				<DocumentGrid
					projectId={project.id}
					files={files}
					onUploadSuccess={handleManualUpload}
				/>

				<Card className="bg-orange-50/30 border-orange-100">
					<CardContent className="pt-4 text-xs text-orange-800">
						<strong>Conseil IA :</strong> Pensez à demander une attestation
						d'assurance décennale à votre artisan.
					</CardContent>
				</Card>
			</div>
		</div>
	);
}
