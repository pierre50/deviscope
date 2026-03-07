"use client";

import {
	type ComparisonAnalysis,
	isComparison,
	isQuoteAnalysis,
	isSimulation,
} from "@deviscope/shared";
import {
	ArrowRight,
	Building2,
	Calculator,
	CheckCircle2,
	Files,
} from "lucide-react";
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
import { useUI } from "@/context/UIContext";

export default function ProjectPage() {
	const router = useRouter();
	const { project, files, analyses } = useProject();
	const { openAnalysis } = useUI();

	const { lastSimulation, lastComparison, lastQuoteAnalysis } = useMemo(() => {
		if (!analyses)
			return {
				lastSimulation: null,
				lastComparison: null,
				lastQuoteAnalysis: null,
			};

		const simulation = analyses
			.filter(isSimulation)
			.sort(
				(a, b) =>
					new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
			)[0];

		const comparison = analyses
			.filter(isComparison)
			.sort(
				(a, b) =>
					new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
			)[0];

		const quoteAnalysis = analyses.filter(isQuoteAnalysis).sort((a, b) => {
			const scoreA = a.data.verdict?.globalScore ?? 0;
			const scoreB = b.data.verdict?.globalScore ?? 0;
			return scoreB - scoreA;
		})[0];

		return {
			lastSimulation: simulation ?? null,
			lastComparison: comparison ?? null,
			lastQuoteAnalysis: quoteAnalysis ?? null,
		};
	}, [analyses]);

	const displayAmount = useMemo(() => {
		const topDevisName = lastComparison?.data?.classementFinal?.[0]?.devis;
		const topDevisData = lastComparison?.data?.analyseParDevis?.find(
			(d: ComparisonAnalysis.DevisDetailedAnalysis) =>
				d.entreprise === topDevisName,
		);

		const amount =
			topDevisData?.totalTtc ??
			lastComparison?.data?.analyseParDevis?.[0]?.totalTtc ??
			lastSimulation?.data?.chiffrage?.totalTtcProbable ??
			0;

		return new Intl.NumberFormat("fr-FR", {
			style: "currency",
			currency: "EUR",
		}).format(amount);
	}, [lastComparison, lastSimulation]);

	if (!project) {
		return;
	}

	return (
		<div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-104px)] lg:h-[calc(100vh-160px)] min-h-0">
			<div className="lg:col-span-8 flex flex-col h-full min-h-0 order-first">
				<ConversationalForm className="border-0 lg:border border-slate-200 rounded-none lg:rounded-(--radius) shadow-none lg:shadow-sm" />{" "}
			</div>
			<div className="hidden lg:flex lg:col-span-4 flex-col gap-4 lg:pr-2 order-last">
				{(lastComparison || lastSimulation) && (
					<Callout
						iconVariant="primary"
						icon={Calculator}
						isClickable
						onClick={() => openAnalysis(lastComparison || lastSimulation)}
					>
						{lastComparison ? "Meilleure Offre" : "Budget Estimé"}

						{lastComparison && (
							<>
								<Typography variant="p" bold>
									{lastComparison.data?.recommandationFinale?.devisRecommande
										? `L'offre de ${lastComparison.data?.recommandationFinale.devisRecommande.toUpperCase()} est préconisée.`
										: lastComparison.data?.syntheseExecutive}
								</Typography>
								{lastComparison.data?.syntheseExecutive &&
									lastComparison.data?.recommandationFinale
										?.devisRecommande && (
										<Typography italic variant="sm" className="line-clamp-3">
											"{lastComparison.data?.syntheseExecutive}"
										</Typography>
									)}
							</>
						)}

						<Typography variant="h2" color="primary">
							{displayAmount}
						</Typography>
						{lastSimulation?.data?.entete?.titreMetier && (
							<Typography variant="sm" color="muted">
								{lastSimulation?.data?.entete?.titreMetier}
							</Typography>
						)}
					</Callout>
				)}
				{/* 3. POINTS FORTS (Style Callout Slate) */}
				{lastQuoteAnalysis && !lastComparison && (
					<Callout
						isClickable
						icon={Calculator}
						iconVariant="primary"
						onClick={() => openAnalysis(lastQuoteAnalysis)}
					>
						<div className="flex flex-col gap-2">
							<div className="flex justify-between">
								<Typography bold className="truncate">
									{lastQuoteAnalysis.data?.rawExtraction?.entreprise ||
										"Analyse Devis"}
								</Typography>
								{lastQuoteAnalysis.data?.legalAudit?.isRge && (
									<Badge variant="successGlass">RGE</Badge>
								)}
							</div>

							<div className="flex flex-wrap gap-1.5">
								{lastQuoteAnalysis.data?.technicalAnalysis?.strengths
									?.slice(0, 2)
									.map((strength: string, index: number) => (
										<Badge key={index} variant="secondary">
											+ {strength}
										</Badge>
									))}
							</div>
							<Typography italic variant="sm" className="line-clamp-3">
								"{lastQuoteAnalysis.data?.verdict?.expertVerdict}"
							</Typography>
						</div>
					</Callout>
				)}
				<Sheet>
					<SheetTrigger asChild>
						<Callout isClickable icon={Files}>
							<Typography variant="p">Documents joints</Typography>
							<Typography variant="sm" color="muted">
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
				<Callout icon={CheckCircle2} iconVariant="success">
					<Typography variant="p">Conseil Expert</Typography>
					<Typography variant="sm" color="muted">
						{lastSimulation?.data?.conseilsTechniques?.[0] ||
							"Vérifiez bien la date de validité de l'assurance."}
					</Typography>
				</Callout>
			</div>
		</div>
	);
}
