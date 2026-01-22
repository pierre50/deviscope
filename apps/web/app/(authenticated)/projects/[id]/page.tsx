"use client";

import type { ProjectFile } from "@deviscope/shared";
import { AlertCircle, Building2, Files } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { ConversationalForm } from "@/components/dashboard/conversationalForm/ConversationalForm";
import { DocumentGrid } from "@/components/dashboard/DocumentGrid";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from "@/components/ui/sheet";
import { useProject } from "@/context/ProjectContext";

export default function ProjectPage() {
	const formRef = useRef<any>(null);
	const router = useRouter();
	const { project } = useProject();
	const [files, setFiles] = useState<ProjectFile[]>(project?.files || []);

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
			<div className="lg:col-span-8 flex flex-col min-h-0">
				<ConversationalForm
					ref={formRef}
					projectId={project.id}
					files={files}
					setFiles={setFiles}
					initialData={project}
				/>
			</div>

			<div className="lg:col-span-4 flex flex-col gap-4 overflow-y-auto pr-2">
				<Card className="border-primary/10 shadow-sm bg-white">
					<CardHeader className="pb-2">
						<CardTitle className="text-lg">Expertise Live</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="text-3xl font-bold text-primary">
							{project.totalAmount || "0 €"} HT
						</div>
						<p className="text-sm text-muted-foreground mt-1">
							Basé sur {files.length} document{files.length > 1 ? "s" : ""}
						</p>
					</CardContent>
				</Card>

				<Card className="bg-slate-50 border-dashed border-slate-200">
					<CardContent className="pt-6 flex flex-col items-center text-center">
						<p className="text-sm text-slate-600 mb-3 font-medium">
							Besoin de consulter vos fichiers ?
						</p>

						<Sheet>
							<SheetTrigger asChild>
								<Button
									variant="outline"
									size="sm"
									className="bg-white hover:bg-white shadow-sm"
								>
									<Files className="h-4 w-4 mr-2 text-primary" />
									Consulter la bibliothèque ({files.length})
								</Button>
							</SheetTrigger>

							<SheetContent className="sm:max-w-md overflow-y-auto">
								<SheetHeader className="mb-6">
									<SheetTitle className="flex items-center gap-2">
										<Building2 className="h-5 w-5 text-primary" />
										Documents du projet
									</SheetTitle>
									<SheetDescription>
										Visualisez les photos et devis sans quitter votre discussion
										avec l'IA.
									</SheetDescription>
								</SheetHeader>

								{/* Utilisation de ton composant Grid existant en 1 colonne pour le Sheet */}
								<DocumentGrid files={files} columns="grid-cols-1" />

								<div className="mt-6 pt-6 border-t text-center">
									<Button
										variant="ghost"
										size="sm"
										className="text-slate-400 text-[10px]"
										onClick={() =>
											router.push(`/projects/${project.id}/documents`)
										}
									>
										Gérer les fichiers sur la page dédiée →
									</Button>
								</div>
							</SheetContent>
						</Sheet>
					</CardContent>
				</Card>

				<Card className="bg-orange-50/30 border-orange-100">
					<CardContent className="pt-4 text-xs text-orange-800 italic">
						<strong>Conseil IA :</strong> Pensez à demander une attestation
						d'assurance décennale à votre artisan.
					</CardContent>
				</Card>
			</div>
		</div>
	);
}
