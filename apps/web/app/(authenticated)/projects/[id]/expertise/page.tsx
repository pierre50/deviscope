"use client";

import type { ProjectAnalysis } from "@deviscope/shared"; // Importe ton type ici
import {
	ArrowRight,
	BarChart3,
	Calculator,
	FileSearch,
	Image as ImageIcon,
	Info,
	LayoutGrid,
	Loader2,
	TrendingUp,
} from "lucide-react";
import { useEffect, useState } from "react";
import { DocumentGrid } from "@/components/dashboard/DocumentGrid";
import { ExpertiseDetail } from "@/components/dashboard/ExpertiseDetail";
import { QuoteAnalysisDetail } from "@/components/dashboard/QuoteAnalysisDetail";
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
	const [analyses, setAnalyses] = useState<ProjectAnalysis[]>([]);
	const [loadingAnalysis, setLoadingAnalysis] = useState(true);

	useEffect(() => {
		async function fetchAnalyses() {
			if (!project?.id) return;
			try {
				const response = await apiClient.get(
					`/projects/${project.id}/analysis`,
				);
				// Le backend renvoie maintenant un tableau d'analyses
				setAnalyses(Array.isArray(response.data) ? response.data : []);
			} catch (err) {
				console.error("Erreur lors de la récupération des analyses");
			} finally {
				setLoadingAnalysis(false);
			}
		}
		fetchAnalyses();
	}, [project?.id]);

	if (projectLoading || loadingAnalysis) {
		return (
			<div className="flex h-screen items-center justify-center">
				<Loader2 className="animate-spin h-8 w-8 text-blue-600" />
			</div>
		);
	}

	// --- FILTRAGE DES DONNÉES ---
	const simulation = analyses.find((a) => a.type === "simulation");
	const quoteAnalyses = analyses.filter((a) => a.type === "quote_analysis");
	const comparison = analyses.find((a) => a.type === "comparison");
	const photos =
		project?.files?.filter((f) => f.type.startsWith("image/")) || [];

	return (
		<div className="max-w-6xl mx-auto space-y-8 pb-10 px-4">
			{/* 1. SECTION SIMULATION (L'ESTIMATION IA) */}
			{simulation ? (
				<section className="bg-gradient-to-br from-indigo-600 to-blue-700 rounded-3xl p-6 text-white shadow-xl shadow-blue-100">
					<div className="flex items-start justify-between mb-6">
						<div>
							<div className="flex items-center gap-2 mb-2">
								<Badge className="bg-white/20 hover:bg-white/30 border-none text-white">
									{simulation.metadata?.domain || "Analyse Technique"}
								</Badge>
								<span className="text-xs text-blue-100 opacity-80">
									Indice de confiance :{" "}
									{(simulation.metadata?.confidenceIndex * 100).toFixed(0)}%
								</span>
							</div>
							<h2 className="text-xl font-bold">
								Estimation de référence (Simulation)
							</h2>
						</div>
						<Calculator className="h-10 w-10 text-white/20" />
					</div>

					<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
						<div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10">
							<p className="text-[10px] font-bold text-blue-100 uppercase mb-1">
								Budget Probable
							</p>
							<p className="text-2xl font-black">
								{/* Correction des clés : chiffrage.totalTtcProbable */}
								{(
									simulation.data.chiffrage?.totalTtcProbable || 0
								).toLocaleString()}
								€
							</p>
							<p className="text-[10px] text-blue-200 mt-1">
								Fourchette :{" "}
								{(
									simulation.data.chiffrage?.fourchetteEstimation?.min || 0
								).toLocaleString()}
								€ -{" "}
								{(
									simulation.data.chiffrage?.fourchetteEstimation?.max || 0
								).toLocaleString()}
								€
							</p>
						</div>

						<div className="md:col-span-2 bg-white text-slate-900 rounded-2xl p-4 flex items-center justify-between shadow-inner">
							<div className="max-w-[70%]">
								<p className="text-[10px] font-black uppercase mb-1 flex items-center gap-1 text-indigo-600">
									<Info className="h-3 w-3" /> Expertise Visuelle
								</p>
								<p className="text-sm line-clamp-2 italic text-slate-600">
									{/* Correction de la clé : expertiseVisuelle */}"
									{simulation.data.expertiseVisuelle ||
										"Analyse technique disponible dans le rapport."}
									"
								</p>
							</div>
							<Sheet>
								<SheetTrigger asChild>
									<Button className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-md rounded-xl transition-all active:scale-95">
										Détails
									</Button>
								</SheetTrigger>
								<SheetContent className="sm:max-w-[750px] overflow-y-auto">
									<SheetHeader className="border-b pb-4 mb-4">
										<SheetTitle className="text-2xl font-black flex items-center gap-2">
											<BarChart3 className="text-indigo-600" /> Expertise
											Détaillée
										</SheetTitle>
										<SheetDescription>
											Analyse des points techniques et décomposition du budget.
										</SheetDescription>
									</SheetHeader>
									<ExpertiseDetail analysis={simulation} />
								</SheetContent>
							</Sheet>
						</div>
					</div>
				</section>
			) : (
				<div className="rounded-3xl border-2 border-dashed p-10 text-center text-slate-400 bg-slate-50/50">
					<p className="text-sm font-medium">
						Aucune simulation générée. Envoyez vos photos pour obtenir un
						chiffrage.
					</p>
				</div>
			)}

			{/* 2. SECTION COMPARAISON (S'IL Y A PLUSIEURS DEVIS) */}
			{comparison && (
				<section className="bg-emerald-50 border border-emerald-100 rounded-3xl p-6">
					<div className="flex items-center gap-4 mb-4">
						<div className="p-3 bg-emerald-500 rounded-xl text-white">
							<TrendingUp className="h-6 w-6" />
						</div>
						<div>
							<h3 className="font-bold text-emerald-900">
								Comparatif de Marché
							</h3>
							<p className="text-sm text-emerald-700">
								L'IA a comparé vos {quoteAnalyses.length} devis avec la
								simulation.
							</p>
						</div>
					</div>
					<Button
						variant="outline"
						className="border-emerald-200 text-emerald-700 hover:bg-emerald-100 w-full md:w-auto"
					>
						Ouvrir le tableau comparatif
					</Button>
				</section>
			)}

			{/* 3. GRILLE : ANALYSES DE DEVIS VS PHOTOS */}
			<div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
				{/* LISTE DES DEVIS ANALYSÉS */}
				<div className="lg:col-span-2 space-y-6">
					<div className="flex items-center justify-between">
						<div className="flex items-center gap-2">
							<FileSearch className="h-5 w-5 text-slate-400" />
							<h3 className="font-bold text-lg text-slate-800">
								Analyses de devis ({quoteAnalyses.length})
							</h3>
						</div>
					</div>

					<div className="grid grid-cols-1 gap-4">
						{quoteAnalyses.length > 0 ? (
							quoteAnalyses.map((qa) => (
								<Sheet key={qa.id}>
									<SheetTrigger asChild>
										<div className="group bg-white border border-slate-200 rounded-2xl p-5 hover:border-blue-300 hover:shadow-md transition-all flex items-center justify-between cursor-pointer">
											<div className="flex items-center gap-4">
												<div className="h-12 w-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
													<LayoutGrid className="h-6 w-6" />
												</div>
												<div>
													<p className="font-bold text-slate-900">
														{/* On affiche le nom de l'entreprise si l'IA l'a trouvé, sinon le nom du fichier */}
														{qa.data?.devisInfo?.entreprise ||
															qa.metadata?.fileName ||
															"Analyse Devis"}
													</p>
													<div className="flex items-center gap-2 mt-1">
														<div className="flex items-center gap-1">
															<span className="text-[10px] font-bold text-slate-400 uppercase">
																Score :
															</span>
															<span
																className={`text-xs font-black ${
																	(qa.data?.expertAnalysis?.globalScore || 0) >
																	80
																		? "text-emerald-600"
																		: "text-amber-600"
																}`}
															>
																{/* UPDATE : Utilisation de expertAnalysis.globalScore */}
																{qa.data?.expertAnalysis?.globalScore || 0}/100
															</span>
														</div>
														{qa.data?.devisInfo?.materielIdentifie && (
															<>
																<span className="text-slate-300 text-[10px]">
																	•
																</span>
																<span className="text-[10px] text-slate-500 font-medium">
																	{qa.data.devisInfo.materielIdentifie}
																</span>
															</>
														)}
													</div>
												</div>
											</div>
											<ArrowRight className="h-5 w-5 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
										</div>
									</SheetTrigger>
									<SheetContent className="sm:max-w-[750px] overflow-y-auto">
										<SheetHeader className="mb-4">
											<SheetTitle className="flex items-center gap-2">
												Audit :{" "}
												{qa.data?.devisInfo?.entreprise || "Analyse détaillée"}
											</SheetTitle>
										</SheetHeader>
										<QuoteAnalysisDetail analysis={qa} />
									</SheetContent>
								</Sheet>
							))
						) : (
							<div className="text-center py-10 bg-slate-50 rounded-2xl border border-dashed text-slate-400 text-sm italic">
								Envoyez vos devis reçus dans le chat pour les auditer.
							</div>
						)}
					</div>
				</div>

				{/* GALERIE PHOTOS */}
				<div className="space-y-6">
					<div className="flex items-center gap-2">
						<ImageIcon className="h-5 w-5 text-slate-400" />
						<h3 className="font-bold text-lg text-slate-800">
							Galerie Projet ({photos.length})
						</h3>
					</div>
					<div className="bg-white p-4 rounded-3xl border border-slate-100">
						<DocumentGrid files={project?.files || []} />
					</div>
				</div>
			</div>
		</div>
	);
}
