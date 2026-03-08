"use client";

import {
	isComparison,
	isQuoteAnalysis,
	isSimulation,
	type SimulationAnalysis,
} from "@deviscope/shared";
import {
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
import { DocumentGrid } from "@/components/dashboard/DocumentGrid";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Callout } from "@/components/ui/Callout";
import { Card, CardContent } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Typography } from "@/components/ui/Typography";
import { useProject } from "@/context/project/ProjectProvider";
import { useUI } from "@/context/UIContext";

export default function ExpertisePage() {
	const { loading, analyses, files } = useProject();

	const { openAnalysis } = useUI();

	if (loading) {
		return (
			<div className="flex h-screen items-center justify-center">
				<Loader2 className="animate-spin h-8 w-8 text-primary" />
			</div>
		);
	}

	const simulation = analyses.find(isSimulation);
	const quoteAnalyses = analyses.filter(isQuoteAnalysis);
	const comparison = analyses.find(isComparison);
	const photos = files?.filter((f) => f.type.startsWith("image/")) || [];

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
											"Analyse Technique"}
									</Badge>
								</div>
								{/* Titre dynamique basé sur la synthèse de l'IA */}
								<Typography variant="h2" color="white">
									{simulation.data?.entete?.syntheseProjet ||
										"Estimation de référence"}
								</Typography>
								<Typography
									variant="sm"
									color="muted"
									className="flex items-center gap-1 mt-1"
								>
									<MapPin className="h-3 w-3" />{" "}
									{simulation.data?.entete?.localisationStylisee ||
										"Localisation non précisée"}
								</Typography>
							</div>
							<Calculator className={`h-8 w-8 text-white opacity-40`} />
						</div>

						<div className="grid grid-cols-1 xl:grid-cols-4 gap-4">
							{/* BUDGET - Glassmorphism */}
							<Callout
								variant="dark-glass"
								className="flex flex-col justify-center min-w-45 w-full"
							>
								<div className="flex justify-between items-start">
									<Typography color="muted" bold>
										Budget Probable
									</Typography>
								</div>

								<Typography variant="h1" color="white" className="my-1">
									{Math.round(
										simulation.data?.chiffrage?.totalTtcProbable || 0,
									).toLocaleString("fr-FR")}{" "}
									€
								</Typography>

								{simulation.data?.chiffrage?.fourchetteEstimation && (
									<Typography variant="sm" color="muted" className="mb-2">
										Plage :{" "}
										{Math.round(
											simulation.data.chiffrage.fourchetteEstimation.min || 0,
										).toLocaleString("fr-FR")}
										€ —{" "}
										{Math.round(
											simulation.data.chiffrage.fourchetteEstimation.max || 0,
										).toLocaleString("fr-FR")}
										€
									</Typography>
								)}

								<div className="flex justify-between items-center mt-auto pt-2 border-t border-white/10">
									<Typography variant="sm" color="muted" italic>
										TTC estimé
									</Typography>
									<Typography variant="sm" color="muted">
										TVA (
										{((simulation.data?.chiffrage?.tauxTva || 0) * 100).toFixed(
											1,
										)}
										%) :{" "}
										<span className="text-white">
											{Math.round(
												simulation.data?.chiffrage?.tva || 0,
											).toLocaleString("fr-FR")}
											€
										</span>
									</Typography>
								</div>
							</Callout>

							{/* MÉTRÉS */}
							<Callout
								variant="dark-glass"
								className="flex flex-col justify-center min-w-35"
							>
								<Typography
									color="muted"
									bold
									className="flex gap-2 items-center mb-3 text-[10px] uppercase tracking-wider"
								>
									<BarChart3 className="h-3 w-3" /> Métrés Principaux
								</Typography>

								<div className="space-y-3">
									{simulation.data?.metreEstime?.items
										?.filter(
											(item: SimulationAnalysis.MetreItem) =>
												item.label.toLowerCase().includes("sol") ||
												item.label.toLowerCase().includes("mur"),
										)
										.slice(0, 2)
										.map(
											(item: SimulationAnalysis.MetreItem, index: number) => (
												<div
													key={index}
													className="border-l-2 border-primary pl-2"
												>
													<div className="flex items-baseline gap-1">
														<Typography
															variant="h2"
															color="white"
															className="leading-none"
														>
															{item.valeur.split(" ")[0]}
														</Typography>
														<Typography variant="sm" color="muted">
															{item.valeur.split(" ")[1]}
														</Typography>
													</div>
													<Typography
														variant="sm"
														color="muted"
														className="text-[10px]"
													>
														{item.label}
													</Typography>
												</div>
											),
										)}

									{/* Fallback : si aucun sol/mur n'est trouvé, on affiche le premier item dispos */}
									{!simulation.data?.metreEstime?.items?.some(
										(i: SimulationAnalysis.MetreItem) =>
											i.label.toLowerCase().includes("sol") ||
											i.label.toLowerCase().includes("mur"),
									) &&
										simulation.data?.metreEstime?.items?.[0] && (
											<div>
												<Typography variant="h2" color="white">
													{simulation.data.metreEstime.items[0].valeur}
												</Typography>
												<Typography variant="sm" color="muted">
													{simulation.data.metreEstime.items[0].label}
												</Typography>
											</div>
										)}
								</div>
							</Callout>

							{/* EXPERTISE - Bloc contrasté */}
							<Callout className="md:col-span-2 flex items-center justify-between">
								<div className="w-full">
									<Typography className="mb-1 flex items-center gap-1">
										<Info className="h-3 w-3" /> Synthèse Expertise
									</Typography>
									<Typography variant="sm" italic className="line-clamp-2">
										"
										{simulation.data?.expertiseVisuelle ||
											"Analyse technique disponible dans le rapport détaillé."}
										"
									</Typography>
								</div>

								<Button onClick={() => openAnalysis(simulation)}>
									Rapport complet
								</Button>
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
				<Callout
					icon={TrendingUp}
					onClick={() => openAnalysis(comparison)}
					isClickable
					size="lg"
					actionText="Voir le comparatif"
				>
					<Typography variant="h3">Comparatif de Marché</Typography>
					<Typography>
						L'IA a comparé vos {quoteAnalyses.length} devis avec la simulation.
					</Typography>
				</Callout>
			)}

			{/* 3. GRILLE : ANALYSES DE DEVIS VS PHOTOS */}
			<div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
				{/* LISTE DES DEVIS ANALYSÉS */}
				<div className="lg:col-span-2 space-y-6">
					<div className="flex items-center justify-between">
						<div className="flex items-center gap-2">
							<FileSearch className="h-5 w-5 text-muted-foreground" />
							<Typography variant="h3">
								Analyses de devis ({quoteAnalyses.length})
							</Typography>
						</div>
					</div>

					<div className="grid grid-cols-1 gap-4">
						{quoteAnalyses.length > 0 ? (
							quoteAnalyses.map((qa) => {
								const score = qa.data?.verdict?.globalScore || 0;
								const extraction = qa.data?.rawExtraction;
								const total = extraction?.totalTtc;

								return (
									<Callout
										key={qa.id}
										size="lg"
										icon={LayoutGrid}
										isClickable
										onClick={() => openAnalysis(qa)}
									>
										<div className="space-y-1">
											<Typography bold>
												{extraction?.entreprise || "Analyse Devis"}
											</Typography>

											<div className="flex items-center gap-3">
												<div className="flex items-center gap-1">
													<Typography variant="sm">Score</Typography>
													<Typography
														variant="sm"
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

											<div className="flex items-center gap-3">
												{total ? (
													<Typography variant="h3">
														{total.toLocaleString("fr-FR")} €
													</Typography>
												) : (
													<Typography variant="sm" color="muted" italic>
														Prix non extrait
													</Typography>
												)}
											</div>
										</div>
									</Callout>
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
						<ImageIcon className="h-5 w-5 text-muted-foreground" />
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
