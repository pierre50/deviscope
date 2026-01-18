"use client";

import type { ProjectFile } from "@deviscope/shared";
import { AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { ConversationalForm } from "@/components/dashboard/conversationalForm/ConversationalForm";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
				<Card className="border-blue-100 shadow-sm bg-white">
					<CardHeader className="pb-2">
						<CardTitle className="text-lg">Expertise Live</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="text-3xl font-bold text-blue-600">
							{project.totalAmount || "0 €"} HT
						</div>
						<p className="text-sm text-muted-foreground mt-1">
							Basé sur {files.length} document{files.length > 1 ? "s" : ""}
						</p>
					</CardContent>
				</Card>

				<Card className="bg-slate-50 border-dashed">
					<CardContent className="pt-6 flex flex-col items-center text-center">
						<p className="text-sm text-slate-600 mb-3">
							Besoin de gérer vos fichiers ?
						</p>
						<Button
							variant="outline"
							size="sm"
							onClick={() => router.push(`/projects/${project.id}/documents`)}
						>
							Voir tous les documents
						</Button>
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
