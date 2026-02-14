"use client";

import {
	AlertCircle,
	BarChart3,
	Calculator,
	FileSearch,
	Image as ImageIcon,
	Info,
	LayoutGrid,
	Loader2,
	MapPin,
	TrendingUp,
} from "lucide-react";
import { ComparisonDetail } from "@/components/dashboard/ComparisonDetail/ComparisonDetail";
import { DocumentGrid } from "@/components/dashboard/DocumentGrid";
import { QuoteAnalysisDetail } from "@/components/dashboard/QuoteAnalysisDetail/QuoteAnalysisDetail";
import { SimulationDetail } from "@/components/dashboard/SimulationDetail/SimulationDetail";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Callout } from "@/components/ui/Callout";
import { Card, CardContent } from "@/components/ui/Card";
import { ConfidenceBadge } from "@/components/ui/ConfidenceBadge";
import { EmptyState } from "@/components/ui/EmptyState";
import {
	Sheet,
	SheetContent,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from "@/components/ui/Sheet";
import { Typography } from "@/components/ui/Typography";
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
				<Card variant="dark">
					<CardContent>
						{/* Header de la section - Plus "Audit" */}
						<div className="flex items-start justify-between mb-6">
							<div>
								<div className="flex items-center gap-2 mb-2">
									<Badge variant="glass">
										{simulation.data?.entete?.titreMetier ||
											simulation.metadata?.domain ||
											"Analyse Technique"}
									</Badge>

									<ConfidenceBadge confidence={confidence} />
								</div>
								{/* Titre dynamique basé sur la synthèse de l'IA */}
								<Typography variant="h2" color="white">
									{simulation.data?.entete?.syntheseProjet ||
										"Estimation de référence"}
								</Typography>
								<Typography
									variant="xs"
									color="slate"
									className="flex items-center gap-1 mt-1"
								>
									<MapPin className="h-3 w-3" />{" "}
									{simulation.data?.entete?.localisationStylisee ||
										simulation.metadata?.location ||
										"Localisation non précisée"}
								</Typography>
							</div>
							<Calculator className={`h-8 w-8 text-white opacity-40`} />
						</div>

						<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
							{/* BUDGET - Glassmorphism */}
							<Callout
								variant="dark-glass"
								className="flex flex-col justify-center"
							>
								<Typography color="slate" bold>
									Budget Probable
								</Typography>
								<Typography variant="h1" color="white">
									{Math.round(
										simulation.data?.chiffrage?.totalTtcProbable || 0,
									).toLocaleString("fr-FR")}{" "}
									€
								</Typography>
								<div className="flex justify-between items-center mt-1">
									<Typography variant="xs" color="slate" italic>
										TTC estimé
									</Typography>
									<Typography variant="xs" color="slate">
										TVA{" "}
										{simulation.data?.chiffrage?.tva
											? Math.round(simulation.data.chiffrage.tva)
											: 0}
										€
									</Typography>
								</div>
							</Callout>

							{/* MÉTRÉS */}
							<Callout
								variant="dark-glass"
								className="flex flex-col justify-center"
							>
								<Typography
									color="slate"
									bold
									className="flex gap-2 items-center"
								>
									<BarChart3 className="h-3 w-3" /> Métrés (IA)
								</Typography>
								{simulation.data?.metreEstime?.lineaireMl &&
								simulation.data?.metreEstime?.lineaireMl !== "0" ? (
									<>
										<Typography variant="h1" color="white">
											{simulation.data.metreEstime.lineaireMl}
										</Typography>
										<Typography variant="xs" color="slate">
											Linéaire
										</Typography>
									</>
								) : null}
								{simulation.data?.metreEstime?.surfaceM2 && (
									<>
										<Typography variant="h1" color="white">
											{simulation.data.metreEstime.surfaceM2}
										</Typography>
										<Typography variant="xs" color="slate">
											Surface
										</Typography>
									</>
								)}
							</Callout>

							{/* EXPERTISE - Bloc contrasté */}
							<Callout className="md:col-span-2 flex items-center justify-between">
								<div className="max-w-[65%]">
									<Typography className="mb-1 flex items-center gap-1">
										<Info className="h-3 w-3" /> Synthèse Expertise
									</Typography>
									<Typography variant="xs" italic className="line-clamp-2">
										"
										{simulation.data?.expertiseVisuelle ||
											"Analyse technique disponible dans le rapport détaillé."}
										"
									</Typography>
								</div>

								<Sheet>
									<SheetTrigger asChild>
										<Button>Rapport complet</Button>
									</SheetTrigger>
									<SheetContent className="sm:max-w-[900px] overflow-y-auto">
										<SheetHeader className="mb-6">
											<SheetTitle>Expertise Détaillée</SheetTitle>
										</SheetHeader>
										<SimulationDetail analysis={simulation} />
									</SheetContent>
								</Sheet>
							</Callout>
						</div>
					</CardContent>
				</Card>
			) : (
				<EmptyState
					title="Aucune estimation"
					description="Envoyez vos photos dans le chat pour que l'IA génère une estimation des travaux."
					icon={Calculator}
				/>
			)}

			{/* 2. SECTION COMPARAISON (S'IL Y A PLUSIEURS DEVIS) */}
			{comparison && (
				<Sheet>
					<SheetTrigger asChild>
						<Callout
							icon={TrendingUp}
							isClickable
							size="lg"
							actionText="Voir le comparatif"
						>
							<Typography variant="h3">Comparatif de Marché</Typography>
							<Typography>
								L'IA a comparé vos {quoteAnalyses.length} devis avec la
								simulation.
							</Typography>
						</Callout>
					</SheetTrigger>

					<SheetContent className="sm:max-w-[900px] overflow-y-auto">
						<SheetHeader className="mb-6">
							<SheetTitle>Tableau comparatif global</SheetTitle>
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
							<Typography variant="h3">
								Analyses de devis ({quoteAnalyses.length})
							</Typography>
						</div>
					</div>

					<div className="grid grid-cols-1 gap-4">
						{quoteAnalyses.length > 0 ? (
							quoteAnalyses.map((qa) => {
								// 1. On récupère les données selon ta nouvelle structure normalisée
								const score = qa.data?.verdict?.globalScore || 0;
								const extraction = qa.data?.rawExtraction;
								const technical = qa.data?.technicalAnalysis;

								// Pour le prix, on utilise le totalTtc extrait
								const total = extraction?.totalTtc;

								// Pour la fourchette, on va chercher dans la comparaison technique
								const range = technical?.comparisonWithSimulation;

								// Pour les risques, on compte les redFlags
								const risques = technical?.redFlags?.length || 0;

								return (
									<Sheet key={qa.id}>
										<SheetTrigger asChild>
											<Callout size="lg" icon={LayoutGrid} isClickable>
												<div className="space-y-1">
													<Typography bold>
														{extraction?.entreprise ||
															qa.metadata?.fileName ||
															"Analyse Devis"}
													</Typography>

													{/* SCORE + INFOS LÉGALES */}
													<div className="flex items-center gap-3">
														<div className="flex items-center gap-1">
															<Typography variant="xs">Score</Typography>
															<Typography
																variant="xs"
																bold
																color={
																	score >= 80
																		? "success"
																		: score >= 60
																			? "default"
																			: "error"
																}
															>
																{score}/100
															</Typography>
														</div>
													</div>

													{/* PRIX + COMPARAISON (SI DISPO) */}
													<div className="flex items-center gap-3 text-xs">
														{total ? (
															<Typography variant="h3">
																{total.toLocaleString("fr-FR")} €
															</Typography>
														) : (
															<Typography variant="xs" color="muted" italic>
																Prix non extrait
															</Typography>
														)}

														{range?.itemsComparison && (
															<>
																<span className="text-slate-400">•</span>
																<span className="text-slate-400">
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
											</Callout>
										</SheetTrigger>

										<SheetContent className="sm:max-w-[750px] overflow-y-auto">
											<SheetHeader className="mb-6">
												<SheetTitle>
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
							<EmptyState
								title="Aucun devis audité"
								description="Envoyez les devis de vos artisans pour comparer les prix et détecter les risques."
								icon={FileSearch}
								className="py-16"
							/>
						)}
					</div>
				</div>

				{/* GALERIE PHOTOS */}
				<div className="space-y-6">
					<div className="flex items-center gap-2">
						<ImageIcon className="h-5 w-5 text-slate-400" />
						<Typography variant="h3">
							Galerie Projet ({photos.length})
						</Typography>
					</div>

					{photos.length > 0 ? (
						<DocumentGrid files={photos} />
					) : (
						<EmptyState
							title="Galerie vide"
							description="Ajoutez des photos du chantier pour enrichir l'expertise technique de l'IA."
							icon={ImageIcon}
						/>
					)}
				</div>
			</div>
		</div>
	);
}
