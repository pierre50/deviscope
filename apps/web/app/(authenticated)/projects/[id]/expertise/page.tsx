"use client";

import {
	AlertCircle,
	ArrowRight,
	BarChart3,
	Calculator,
	FileSearch,
	Image as ImageIcon,
	Info,
	LayoutGrid,
	Loader2,
	MapPin,
	ShieldCheck,
	TrendingUp,
} from "lucide-react";
import { ComparisonDetail } from "@/components/dashboard/ComparisonDetail";
import { DocumentGrid } from "@/components/dashboard/DocumentGrid";
import { QuoteAnalysisDetail } from "@/components/dashboard/QuoteAnalysisDetail";
import { SimulationDetail } from "@/components/dashboard/SimulationDetail";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from "@/components/ui/Sheet";
import { useProject } from "@/context/project/ProjectProvider";

export default function ExpertisePage() {
	const { loading, analyses, files } = useProject();

	if (loading) {
		return (
			<div className="flex h-screen items-center justify-center">
				<Loader2 className="animate-spin h-8 w-8 text-primary" />
			</div>
		);
	}

	const simulation = analyses.find((a) => a.type === "simulation");
	const quoteAnalyses = analyses.filter((a) => a.type === "quote_analysis");
	const comparison = analyses.find((a) => a.type === "comparison");
	const photos = files?.filter((f) => f.type.startsWith("image/")) || [];

	const confidence = simulation?.metadata?.confidenceIndex || 0;

	return (
		<div className="max-w-7xl mx-auto space-y-8">
			{/* 1. SECTION SIMULATION (L'ESTIMATION IA) */}
			{simulation ? (
				<section
					className={`relative overflow-hidden bg-primary rounded-[var(--radius)] p-6 text-primary-foreground shadow-xl shadow-primary/20`}
				>
					{/* Header de la section - Plus "Audit" */}
					<div className="flex items-start justify-between mb-6">
						<div>
							<div className="flex items-center gap-2 mb-2">
								<Badge className="bg-white/10 hover:bg-white/20 border-white/20 text-white font-medium">
									{/* On utilise le domaine ou le métier stylisé */}
									{simulation.data?.entete?.titreMetier ||
										simulation.metadata?.domain ||
										"Analyse Technique"}
								</Badge>

								<span className="flex items-center gap-1.5 px-2 py-1 rounded-[var(--radius)] text-[10px] font-bold bg-black/20 text-white border border-white/5">
									<div
										className={`h-1.5 w-1.5 rounded-full animate-pulse ${
											confidence >= 0.7 ? "bg-emerald-400" : "bg-amber-400"
										}`}
									/>
									{/* On affiche le label qu'on a défini ensemble */}
									{confidence >= 0.8
										? "Haute Précision"
										: confidence >= 0.5
											? "Indicatif"
											: "Exploratoire"}{" "}
									({(confidence * 100).toFixed(0)}%)
								</span>
							</div>
							{/* Titre dynamique basé sur la synthèse de l'IA */}
							<h2 className="text-xl font-bold tracking-tight">
								{simulation.data?.entete?.syntheseProjet ||
									"Estimation de référence"}
							</h2>
							<p className="text-[10px] text-white/60 flex items-center gap-1 mt-1">
								<MapPin className="h-3 w-3" />{" "}
								{simulation.data?.entete?.localisationStylisee ||
									simulation.metadata?.location ||
									"Localisation non précisée"}
							</p>
						</div>
						<Calculator className={`h-8 w-8 text-white opacity-40`} />
					</div>

					<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
						{/* BUDGET - Glassmorphism */}
						<div className="bg-white/10 backdrop-blur-md rounded-[var(--radius)] p-4 border border-white/10 flex flex-col justify-center">
							<p className="text-[10px] font-bold text-white/60 uppercase mb-1 tracking-wider">
								Budget Probable
							</p>
							<p className="text-2xl font-black">
								{Math.round(
									simulation.data?.chiffrage?.totalTtcProbable || 0,
								).toLocaleString("fr-FR")}{" "}
								€
							</p>
							<div className="flex justify-between items-center mt-1">
								<p className="text-[10px] text-white/40 italic">TTC estimé</p>
								<span className="text-[10px] font-bold text-white/40">
									TVA{" "}
									{simulation.data?.chiffrage?.tva
										? Math.round(simulation.data.chiffrage.tva)
										: 0}
									€
								</span>
							</div>
						</div>

						{/* MÉTRÉS */}
						<div className="bg-white/10 backdrop-blur-md rounded-[var(--radius)] p-4 border border-white/10 flex flex-col justify-center">
							<p className="text-[10px] font-bold text-white/60 uppercase mb-2 flex items-center gap-1 tracking-wider">
								<BarChart3 className="h-3 w-3" /> Métrés (IA)
							</p>
							<div className="flex gap-4">
								{simulation.data?.metreEstime?.lineaireMl &&
								simulation.data?.metreEstime?.lineaireMl !== "0" ? (
									<div>
										<p className="text-lg font-bold">
											{simulation.data.metreEstime.lineaireMl}
										</p>
										<p className="text-[9px] text-white/50 uppercase font-semibold">
											Linéaire
										</p>
									</div>
								) : null}
								{simulation.data?.metreEstime?.surfaceM2 && (
									<div>
										<p className="text-lg font-bold">
											{simulation.data.metreEstime.surfaceM2}
										</p>
										<p className="text-[9px] text-white/50 uppercase font-semibold">
											Surface
										</p>
									</div>
								)}
								{!simulation.data?.metreEstime?.surfaceM2 &&
									!simulation.data?.metreEstime?.lineaireMl && (
										<p className="text-xs italic text-white/40">
											Analyse en cours...
										</p>
									)}
							</div>
						</div>

						{/* EXPERTISE - Bloc contrasté */}
						<div className="md:col-span-2 bg-slate-50 text-slate-900 rounded-[var(--radius)] p-4 flex items-center justify-between shadow-inner border border-white/20">
							<div className="max-w-[65%]">
								<p className="text-[10px] font-black uppercase mb-1 flex items-center gap-1 text-primary tracking-tighter">
									<Info className="h-3 w-3" /> Synthèse Expertise
								</p>
								<p className="text-xs leading-relaxed italic text-slate-600 line-clamp-2">
									"
									{simulation.data?.expertiseVisuelle ||
										"Analyse technique disponible dans le rapport détaillé."}
									"
								</p>
							</div>

							<Sheet>
								<SheetTrigger asChild>
									<Button className="bg-primary hover:bg-primary/90 text-white shadow-lg rounded-[var(--radius)] h-12 px-6 transition-transform active:scale-95 flex flex-col items-center justify-center">
										<span className="text-sm font-bold">Détails</span>
										<span className="text-[9px] opacity-70 font-normal">
											Rapport complet
										</span>
									</Button>
								</SheetTrigger>
								<SheetContent className="sm:max-w-[850px] overflow-y-auto bg-slate-50 p-0 border-none">
									<div className="sticky top-0 z-10 bg-white border-b px-6 py-4">
										<SheetTitle className="text-2xl font-black flex items-center gap-2">
											<BarChart3 className="text-primary" /> Expertise Détaillée
										</SheetTitle>
										<SheetDescription>
											Analyse pour :{" "}
											{simulation.data?.entete?.syntheseProjet ||
												"Projet technique"}
										</SheetDescription>
									</div>
									<div className="p-2">
										<SimulationDetail analysis={simulation} />
									</div>
								</SheetContent>
							</Sheet>
						</div>
					</div>
				</section>
			) : (
				<div className="rounded-[var(--radius)] border-2 border-dashed p-10 text-center text-slate-400 bg-slate-50/50">
					<p className="text-sm font-medium">
						Aucune simulation générée. Envoyez vos photos pour obtenir un
						chiffrage.
					</p>
				</div>
			)}

			{/* 2. SECTION COMPARAISON (S'IL Y A PLUSIEURS DEVIS) */}
			{comparison && (
				<Sheet>
					<SheetTrigger asChild>
						<section className="group bg-emerald-50 border border-emerald-100 rounded-[var(--radius)] p-6 cursor-pointer hover:border-emerald-300 hover:shadow-md transition-all">
							<div className="flex items-center justify-between">
								<div className="flex items-center gap-4">
									<div className="p-3 bg-emerald-500 rounded-[var(--radius)] text-white group-hover:scale-105 transition-transform">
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

								<div className="flex items-center gap-2 text-emerald-700 font-semibold text-sm">
									Voir le comparatif
									<ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
								</div>
							</div>
						</section>
					</SheetTrigger>

					<SheetContent className="sm:max-w-[900px] overflow-y-auto">
						<SheetHeader className="mb-6">
							<SheetTitle className="flex items-center gap-2">
								<TrendingUp className="h-5 w-5 text-emerald-600" />
								Tableau comparatif global
							</SheetTitle>
						</SheetHeader>

						<ComparisonDetail analysis={comparison} />
					</SheetContent>
				</Sheet>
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
							quoteAnalyses.map((qa) => {
								// 1. On récupère les données selon ta nouvelle structure normalisée
								const score = qa.data?.verdict?.globalScore || 0;
								const extraction = qa.data?.rawExtraction;
								const technical = qa.data?.technicalAnalysis;
								const legal = qa.data?.legalAudit;

								// Pour le prix, on utilise le totalTtc extrait
								const total = extraction?.totalTtc;

								// Pour la fourchette, on va chercher dans la comparaison technique
								const range = technical?.comparisonWithSimulation;

								// Pour les risques, on compte les redFlags
								const risques = technical?.redFlags?.length || 0;

								return (
									<Sheet key={qa.id}>
										<SheetTrigger asChild>
											<div className="group bg-white border border-slate-200 rounded-[var(--radius)] p-5 hover:border-blue-300 hover:shadow-md transition-all flex items-center justify-between cursor-pointer">
												<div className="flex items-start gap-4">
													<div className="h-12 w-12 bg-primary/10 rounded-[var(--radius)] flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors flex-shrink-0">
														<LayoutGrid className="h-6 w-6" />
													</div>

													<div className="space-y-1">
														<p className="font-bold text-slate-900 leading-tight">
															{extraction?.entreprise ||
																qa.metadata?.fileName ||
																"Analyse Devis"}
														</p>

														{/* SCORE + INFOS LÉGALES */}
														<div className="flex items-center gap-3 text-[11px]">
															<div className="flex items-center gap-1">
																<span className="font-bold text-slate-400 uppercase">
																	Score
																</span>
																<span
																	className={`font-black ${
																		score >= 80
																			? "text-emerald-600"
																			: score >= 60
																				? "text-amber-600"
																				: "text-rose-600"
																	}`}
																>
																	{score}/100
																</span>
															</div>

															{legal?.isRge && (
																<>
																	<span className="text-slate-300">•</span>
																	<span className="text-emerald-600 font-bold flex items-center gap-1">
																		<ShieldCheck className="h-3 w-3" /> RGE
																	</span>
																</>
															)}
														</div>

														{/* PRIX + COMPARAISON (SI DISPO) */}
														<div className="flex items-center gap-3 text-xs">
															{total ? (
																<span className="font-black text-slate-800">
																	{total.toLocaleString("fr-FR")} €
																</span>
															) : (
																<span className="text-slate-400 italic">
																	Prix non extrait
																</span>
															)}

															{range?.itemsComparison && (
																<>
																	<span className="text-slate-400">•</span>
																	<span className="text-slate-500">
																		Simulation : {range.verdict}
																	</span>
																</>
															)}
														</div>

														{/* ALERTES / RED FLAGS */}
														{risques > 0 && (
															<div className="flex items-center gap-1 text-[11px] font-semibold text-rose-600">
																<AlertCircle className="h-3 w-3" />
																{risques} point{risques > 1 ? "s" : ""}{" "}
																d'attention
															</div>
														)}
													</div>
												</div>

												<ArrowRight className="h-5 w-5 text-slate-400 group-hover:text-primary group-hover:translate-x-1 transition-all flex-shrink-0" />
											</div>
										</SheetTrigger>

										<SheetContent className="sm:max-w-[750px] overflow-y-auto">
											<SheetHeader className="mb-4">
												<SheetTitle className="flex items-center gap-2">
													Audit :{" "}
													{extraction?.entreprise || "Analyse détaillée"}
												</SheetTitle>
											</SheetHeader>

											<QuoteAnalysisDetail analysis={qa} />
										</SheetContent>
									</Sheet>
								);
							})
						) : (
							<div className="text-center py-10 bg-slate-50 rounded-[var(--radius)] border border-dashed text-slate-400 text-sm italic">
								Envoyez vos devis reçus dans le chat pour les auditer.
							</div>
						)}
					</div>
				</div>

				{/* GALERIE PHOTOS */}
				{/* GALERIE PHOTOS */}
				<div className="space-y-6">
					<div className="flex items-center gap-2">
						<ImageIcon className="h-5 w-5 text-slate-400" />
						<h3 className="font-bold text-lg text-slate-800">
							Galerie Projet ({photos.length})
						</h3>
					</div>

					<div className="bg-white p-4 rounded-[var(--radius)] border border-slate-100">
						{photos.length > 0 ? (
							<DocumentGrid files={photos} />
						) : (
							<div className="flex flex-col items-center justify-center py-12 px-4 text-center">
								<div className="bg-slate-50 p-3 rounded-full mb-3">
									<ImageIcon className="h-6 w-6 text-slate-300" />
								</div>
								<p className="text-sm font-medium text-slate-500">
									Aucune photo pour le moment
								</p>
								<p className="text-[11px] text-slate-400 mt-1 max-w-[180px]">
									Ajoutez des photos via le chat pour enrichir l'expertise.
								</p>
							</div>
						)}
					</div>
				</div>
			</div>
		</div>
	);
}
