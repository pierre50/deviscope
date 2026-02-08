"use client";

import {
	AlertCircle,
	AlertTriangle,
	ArrowRight,
	Building2,
	Calculator,
	CheckCircle2,
	Files,
	Scale,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { ConversationalForm } from "@/components/dashboard/conversationalForm/ConversationalForm";
import { DocumentGrid } from "@/components/dashboard/DocumentGrid";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from "@/components/ui/Sheet";
import { useProject } from "@/context/project/ProjectProvider";

export default function ProjectPage() {
	const router = useRouter();
	const { project, files, analyses } = useProject();

	// Regroupe tes sélections d'analyses pour ne boucler qu'une seule fois
	const { lastSimulation, lastComparison, lastQuoteAnalysis } = useMemo(() => {
		if (!analyses)
			return {
				lastSimulation: null,
				lastComparison: null,
				lastQuoteAnalysis: null,
			};

		// 1. On récupère la toute dernière simulation
		const simulation = analyses
			.filter((a) => a.type === "simulation")
			.sort(
				(a, b) =>
					new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
			)[0]?.data;

		// 2. On récupère la comparaison (souvent unique par projet, mais on prend la plus récente)
		const comparison = analyses
			.filter((a) => a.type === "comparison")
			.sort(
				(a, b) =>
					new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
			)[0]?.data;

		// 3. On récupère l'analyse de devis qui a le MEILLEUR SCORE (globalScore)
		// C'est ça qui garantit que "Meilleure Offre" ne montre pas "la pire"
		const quoteAnalysis = analyses
			.filter((a) => a.type === "quote_analysis")
			.sort((a, b) => {
				const scoreA = a.data?.verdict?.globalScore ?? 0;
				const scoreB = b.data?.verdict?.globalScore ?? 0;
				return scoreB - scoreA; // Tri décroissant : le meilleur score en premier
			})[0];

		return {
			lastSimulation: simulation,
			lastComparison: comparison,
			lastQuoteAnalysis: quoteAnalysis,
		};
	}, [analyses]);

	const displayAmount = useMemo(() => {
		const topDevisName = lastComparison?.classementFinal?.[0]?.devis;
		const topDevisData = lastComparison?.analyseParDevis?.find(
			(d: any) => d.entreprise === topDevisName,
		);

		const amount =
			topDevisData?.totalTtc ??
			lastComparison?.analyseParDevis?.[0]?.totalTtc ??
			lastQuoteAnalysis?.data?.rawExtraction?.montantTtc ??
			lastSimulation?.chiffrage?.totalTtcProbable ??
			0;

		return new Intl.NumberFormat("fr-FR", {
			style: "currency",
			currency: "EUR",
		}).format(amount);
	}, [lastComparison, lastQuoteAnalysis, lastSimulation]);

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
		<div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:h-[calc(100vh-140px)]">
			{/* COLONNE GAUCHE : FORMULAIRE (Full width en mobile) */}
			<div className="lg:col-span-8 flex flex-col min-h-0 lg:min-h-0 h-[calc(100vh-200px)] lg:h-auto order-first">
				<ConversationalForm />
			</div>

			<div className="lg:col-span-4 flex flex-col gap-4 lg:pr-2 order-last">
				{/* 1. CHIFFRE CLÉ (Header de l'expertise) */}
				<Card className="border-primary/20 shadow-md bg-white rounded-[var(--radius)] overflow-hidden">
					<div className="bg-primary h-1.5" />
					<CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
						<CardTitle className="text-[10px] font-black uppercase tracking-[0.15em] text-slate-400">
							{lastComparison ? "Meilleure Offre" : "Budget Estimé"}
						</CardTitle>
						<Calculator className="h-4 w-4 text-primary opacity-40" />
					</CardHeader>
					<CardContent>
						<div className="text-3xl font-black text-primary tracking-tight">
							{displayAmount}
						</div>
						{lastSimulation?.entete?.titreMetier && (
							<p className="text-[11px] font-bold text-slate-500 mt-1 uppercase tracking-wide">
								{lastSimulation?.entete?.titreMetier}
							</p>
						)}

						{lastComparison?.alertesCritiques?.length > 0 && (
							<Link
								href={`/projects/${project.id}/expertise`}
								className="group mt-4 flex items-center justify-between gap-3 bg-rose-50 hover:bg-rose-100 border border-rose-100 p-2.5 rounded-[var(--radius)] transition-all"
							>
								<div className="flex items-center gap-2">
									<div className="relative">
										<AlertTriangle className="h-4 w-4 text-rose-600" />
										<span className="absolute -top-1 -right-1 flex h-2 w-2">
											<span className="animate-ping absolute h-full w-full rounded-full bg-rose-400 opacity-75"></span>
											<span className="relative rounded-full h-2 w-2 bg-rose-500"></span>
										</span>
									</div>
									<span className="text-[10px] font-black text-rose-700 uppercase">
										{lastComparison.alertesCritiques.length} points de vigilance
									</span>
								</div>
								<ArrowRight className="h-3 w-3 text-rose-400 group-hover:translate-x-0.5 transition-transform" />
							</Link>
						)}
					</CardContent>
				</Card>

				{/* 2. VERDICT (Style Callout Emerald) */}
				{lastComparison && (
					<Card className="relative overflow-hidden bg-white border-none shadow-sm ring-1 ring-slate-200">
						<div className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-500" />
						<CardHeader className="pb-2 flex flex-row items-center justify-between">
							<CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2 text-emerald-700">
								<Scale className="h-3.5 w-3.5" /> Verdict Expertise
							</CardTitle>
							<Badge className="bg-emerald-500 text-[8px] h-4 font-black uppercase tracking-tighter">
								AI VALIDATED
							</Badge>
						</CardHeader>
						<CardContent className="space-y-3">
							<p className="text-xs font-bold text-slate-700 leading-snug">
								{lastComparison.recommandationFinale?.devisRecommande
									? `L'offre de ${lastComparison.recommandationFinale.devisRecommande.toUpperCase()} est préconisée.`
									: lastComparison.syntheseExecutive}
							</p>
							<Button
								size="sm"
								variant="secondary"
								className="w-full justify-between bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border-none text-[10px] h-8 font-black uppercase tracking-wide"
								onClick={() => router.push(`/projects/${project.id}/expertise`)}
							>
								Comparer les devis <ArrowRight className="h-3 w-3" />
							</Button>
						</CardContent>
					</Card>
				)}

				{/* 3. POINTS FORTS (Style Callout Slate) */}
				{lastQuoteAnalysis && !lastComparison && (
					<Card className="relative overflow-hidden bg-white border-none shadow-sm ring-1 ring-slate-200">
						<div className="absolute left-0 top-0 bottom-0 w-1 bg-slate-400" />
						<CardHeader className="pb-2 flex flex-row items-center justify-between">
							<CardTitle className="text-[10px] font-black uppercase tracking-widest text-slate-400">
								{lastQuoteAnalysis.data?.rawExtraction?.entreprise ||
									"Analyse Devis"}
							</CardTitle>
							{/* Petit indicateur RGE discret en haut à droite */}
							{lastQuoteAnalysis.data?.legalAudit?.isRge && (
								<span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
									RGE
								</span>
							)}
						</CardHeader>
						<CardContent className="space-y-3">
							<div className="flex flex-wrap gap-1.5">
								{/* On va chercher dans data.technicalAnalysis.strengths */}
								{lastQuoteAnalysis.data?.technicalAnalysis?.strengths
									?.slice(0, 2)
									.map((s: string, i: number) => (
										<Badge
											key={i}
											className="bg-slate-100 text-slate-600 border-none text-[9px] font-bold"
										>
											+ {s}
										</Badge>
									))}
							</div>
							<p className="text-[11px] font-medium text-slate-600 italic leading-relaxed line-clamp-3">
								"{lastQuoteAnalysis.data?.verdict?.expertVerdict}"
							</p>
						</CardContent>
					</Card>
				)}
				{/* 4. DOCUMENTS (Plus minimaliste) */}
				<Sheet>
					<SheetTrigger asChild>
						<button
							type="button"
							className="flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-[var(--radius)] hover:bg-slate-100 transition-colors group"
						>
							<div className="flex items-center gap-3">
								<div className="p-2 bg-white rounded-[var(--radius)] shadow-sm">
									<Files className="h-4 w-4 text-slate-500" />
								</div>
								<div className="text-left">
									<p className="text-[11px] font-black uppercase tracking-wide text-slate-700">
										Documents joints
									</p>
									<p className="text-[10px] font-bold text-slate-400">
										{files.length} fichiers analysés
									</p>
								</div>
							</div>
							<ArrowRight className="h-4 w-4 text-slate-300 group-hover:translate-x-1 transition-transform" />
						</button>
					</SheetTrigger>
					<SheetContent className="sm:max-w-md overflow-y-auto">
						<SheetHeader className="mb-6">
							<SheetTitle className="flex items-center gap-2">
								<Building2 className="h-5 w-5 text-primary" /> Documents
							</SheetTitle>
							<SheetDescription>
								Accédez aux pièces justificatives du projet.
							</SheetDescription>
						</SheetHeader>
						<DocumentGrid files={files} columns="grid-cols-1" />
						<div className="mt-6 pt-6 border-t text-center">
							<Button
								variant="ghost"
								size="sm"
								className="text-slate-400 text-[10px]"
								onClick={() => router.push(`/projects/${project.id}/documents`)}
							>
								Gérer les fichiers sur la page dédiée →
							</Button>
						</div>
					</SheetContent>
				</Sheet>

				{/* 5. CONSEIL IA (Style Callout Orange) */}
				<Card className="relative overflow-hidden bg-orange-50/30 border-none ring-1 ring-orange-100">
					<div className="absolute left-0 top-0 bottom-0 w-1 bg-orange-400" />
					<CardContent className="pt-4 flex gap-3">
						<div className="h-5 w-5 rounded-full bg-orange-100 flex items-center justify-center shrink-0">
							<CheckCircle2 className="h-3 w-3 text-orange-600" />
						</div>
						<div className="space-y-1">
							<p className="text-[10px] font-black text-orange-800 uppercase tracking-widest">
								Conseil Expert
							</p>
							<p className="text-[11px] text-orange-900/80 font-medium leading-snug">
								{lastSimulation?.conseilsTechniques?.[0] ||
									"Vérifiez bien la date de validité de l'assurance."}
							</p>
						</div>
					</CardContent>
				</Card>
			</div>
		</div>
	);
}
