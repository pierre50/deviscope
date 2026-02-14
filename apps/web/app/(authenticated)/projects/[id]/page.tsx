"use client";

import {
	AlertTriangle,
	ArrowRight,
	Building2,
	Calculator,
	CheckCircle2,
	Files,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { ConversationalForm } from "@/components/dashboard/conversationalForm/ConversationalForm";
import { DocumentGrid } from "@/components/dashboard/DocumentGrid";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Callout } from "@/components/ui/Callout";
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from "@/components/ui/Sheet";
import { Typography } from "@/components/ui/Typography";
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
			lastQuoteAnalysis?.data?.rawExtraction?.totalTtc ??
			lastSimulation?.chiffrage?.totalTtcProbable ??
			0;

		return new Intl.NumberFormat("fr-FR", {
			style: "currency",
			currency: "EUR",
		}).format(amount);
	}, [lastComparison, lastQuoteAnalysis, lastSimulation]);

	if (!project) {
		return <></>;
	}

	return (
		<div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:h-[calc(100vh-140px)]">
			{/* COLONNE GAUCHE : FORMULAIRE (Full width en mobile) */}
			<div className="lg:col-span-8 flex flex-col min-h-0 lg:min-h-0 h-[calc(100vh-200px)] lg:h-auto order-first">
				<ConversationalForm />
			</div>

			<div className="lg:col-span-4 flex flex-col gap-4 lg:pr-2 order-last">
				{/* 1. CHIFFRE CLÉ (Header de l'expertise) */}
				{(lastComparison || lastSimulation) && (
					<Callout
						variant="primary"
						icon={Calculator}
						isClickable
						onClick={() => router.push(`/projects/${project.id}/expertise`)}
					>
						{lastComparison ? "Meilleure Offre" : "Budget Estimé"}

						{lastComparison && (
							<>
								<Typography variant="p" bold>
									{lastComparison.recommandationFinale?.devisRecommande
										? `L'offre de ${lastComparison.recommandationFinale.devisRecommande.toUpperCase()} est préconisée.`
										: lastComparison.syntheseExecutive}
								</Typography>
								{lastComparison.syntheseExecutive &&
									lastComparison.recommandationFinale?.devisRecommande && (
										<Typography italic variant="xs" className="line-clamp-3">
											"{lastComparison.syntheseExecutive}"
										</Typography>
									)}
							</>
						)}

						<Typography variant="h2" color="primary">
							{displayAmount}
						</Typography>
						{lastSimulation?.entete?.titreMetier && (
							<Typography variant="p">
								{lastSimulation?.entete?.titreMetier}
							</Typography>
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
							</Link>
						)}
					</Callout>
				)}

				{/* 3. POINTS FORTS (Style Callout Slate) */}
				{lastQuoteAnalysis && !lastComparison && (
					<Callout
						isClickable
						icon={Calculator}
						variant="primary"
						onClick={() => router.push(`/projects/${project.id}/expertise`)}
					>
						<div className="flex flex-col gap-2">
							<div className="flex justify-between">
								<Typography bold className="truncate">
									{lastQuoteAnalysis.data?.rawExtraction?.entreprise ||
										"Analyse Devis"}
								</Typography>
								{lastQuoteAnalysis.data?.legalAudit?.isRge && (
									<Badge variant="success">RGE</Badge>
								)}
							</div>

							<div className="flex flex-wrap gap-1.5">
								{/* On va chercher dans data.technicalAnalysis.strengths */}
								{lastQuoteAnalysis.data?.technicalAnalysis?.strengths
									?.slice(0, 2)
									.map((s: string, i: number) => (
										<Badge key={i} variant="secondary">
											+ {s}
										</Badge>
									))}
							</div>
							<Typography italic variant="xs" className="line-clamp-3">
								"{lastQuoteAnalysis.data?.verdict?.expertVerdict}"
							</Typography>
						</div>
					</Callout>
				)}
				{/* 4. DOCUMENTS (Plus minimaliste) */}
				<Sheet>
					<SheetTrigger asChild>
						<Callout isClickable icon={Files}>
							<Typography variant="p">Documents joints</Typography>
							<Typography variant="xs" color="muted">
								{files.length} fichiers analysés
							</Typography>
						</Callout>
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
								rightIcon={ArrowRight}
								onClick={() => router.push(`/projects/${project.id}/documents`)}
							>
								Gérer les fichiers sur la page dédiée
							</Button>
						</div>
					</SheetContent>
				</Sheet>

				{/* 5. CONSEIL IA (Style Callout Orange) */}
				<Callout icon={CheckCircle2}>
					<Typography variant="p">Conseil Expert</Typography>
					<Typography variant="xs" color="muted">
						{lastSimulation?.conseilsTechniques?.[0] ||
							"Vérifiez bien la date de validité de l'assurance."}
					</Typography>
				</Callout>
			</div>
		</div>
	);
}
