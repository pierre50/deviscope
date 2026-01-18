"use client";

import {
	Calculator,
	Image as ImageIcon,
	Info,
	LayoutGrid,
	Loader2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { DocumentGrid } from "@/components/dashboard/DocumentGrid";
import { ExpertiseDetail } from "@/components/dashboard/ExpertiseDetail";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from "@/components/ui/sheet";
import { useProject } from "@/context/ProjectContext";
import { apiClient } from "@/lib/api-client";

export default function ExpertisePage() {
	const { project, loading: projectLoading } = useProject();
	const [analysis, setAnalysis] = useState<any>(null);
	const [loadingAnalysis, setLoadingAnalysis] = useState(true);

	useEffect(() => {
		async function fetchAnalysis() {
			if (!project?.id) return;
			try {
				const response = await apiClient.get(
					`/projects/${project.id}/analysis`,
				);
				setAnalysis(response.data);
			} catch (err) {
				console.error("Erreur lors de la récupération de l'analyse");
			} finally {
				setLoadingAnalysis(false);
			}
		}
		fetchAnalysis();
	}, [project?.id]);

	if (projectLoading || loadingAnalysis) {
		return (
			<div className="flex h-64 items-center justify-center">
				<Loader2 className="animate-spin h-8 w-8 text-blue-600" />
			</div>
		);
	}

	const photos =
		project?.files?.filter((f) => f.type.startsWith("image/")) || [];

	return (
		<div className="max-w-6xl mx-auto space-y-8 pb-10">
			{/* 1. BLOC ESTIMATION IA (Basé sur ton JSON stocké) */}
			{analysis ? (
				<section className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-3xl p-6 text-white shadow-xl shadow-blue-100">
					<div className="flex items-start justify-between mb-6">
						<div>
							<div className="flex items-center gap-2 mb-2">
								<Badge className="bg-white/20 hover:bg-white/30 border-none text-white">
									{analysis.metadata?.domain || "Analyse Technique"}
								</Badge>
								<span className="text-xs text-blue-200">
									Localisation : {analysis.metadata?.location}
								</span>
							</div>
							<h2 className="text-xl font-bold">Estimation de référence</h2>
						</div>
						<Calculator className="h-10 w-10 text-white/20" />
					</div>

					<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
						<div className="bg-white/10 backdrop-blur-md rounded-2xl p-4">
							<p className="text-xs font-medium text-blue-100 uppercase mb-1">
								Fourchette de prix
							</p>
							<p className="text-2xl font-bold">
								{analysis.data.priceRange.min}€ — {analysis.data.priceRange.max}
								€
							</p>
						</div>

						<div className="md:col-span-2 bg-white text-blue-900 rounded-2xl p-4 flex items-center justify-between">
							<div className="max-w-[70%]">
								<p className="text-xs font-bold uppercase mb-1 flex items-center gap-1">
									<Info className="h-3 w-3" /> Expertise Visuelle
								</p>
								<p className="text-sm line-clamp-2 italic text-slate-600">
									"{analysis.data.expertise}"
								</p>
							</div>
							<Sheet>
								<SheetTrigger asChild>
									<Button className="bg-blue-600 hover:bg-blue-700 text-white shadow-lg">
										Détails & Devis
									</Button>
								</SheetTrigger>
								<SheetContent className="sm:max-w-[700px] overflow-y-auto">
									<SheetHeader className="text-left border-b pb-4 mb-4">
										<SheetTitle className="text-2xl font-black">
											Expertise Détaillée
										</SheetTitle>
										<SheetDescription>
											Consultation du chiffrage IA et des préconisations
											techniques.
										</SheetDescription>
									</SheetHeader>

									<ExpertiseDetail analysis={analysis} />
								</SheetContent>
							</Sheet>
						</div>
					</div>
				</section>
			) : (
				/* État vide si pas d'analyse */
				<div className="rounded-3xl border-2 border-dashed p-12 text-center text-slate-400">
					Aucune simulation disponible. Envoyez des photos dans le chat pour
					commencer.
				</div>
			)}

			{/* 2. SECTION DOCUMENTS & PHOTOS */}
			<div className="grid grid-cols-1 md:grid-cols-3 gap-8">
				<div className="md:col-span-2 space-y-6">
					<div className="flex items-center gap-2">
						<LayoutGrid className="h-5 w-5 text-slate-400" />
						<h3 className="font-bold text-lg">Analyses de devis externes</h3>
					</div>
					{/* ... tes AnalysisCard ... */}
				</div>

				<div className="space-y-6">
					<div className="flex items-center gap-2">
						<ImageIcon className="h-5 w-5 text-slate-400" />
						<h3 className="font-bold text-lg">Photos ({photos.length})</h3>
					</div>
					<DocumentGrid files={project.files} />
				</div>
			</div>
		</div>
	);
}
