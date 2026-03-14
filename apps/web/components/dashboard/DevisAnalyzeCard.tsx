"use client";

import type {
	ProjectAnalysis,
	ProjectFile,
	ProjectJob,
	QuoteAnalysis,
} from "@deviscope/shared";
import { ANALYSIS_STEP_LABELS } from "@deviscope/shared";
import { FileText, Loader2, RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Callout } from "@/components/ui/Callout";
import { PdfPreview } from "@/components/ui/PdfPreview";
import { Typography } from "@/components/ui/Typography";
import { useProject } from "@/context/project/ProjectProvider";
import { apiClient } from "@/lib/api-client";

const RECO_CONFIG: Record<
	QuoteAnalysis.Recommendation,
	{
		label: string;
		variant: "successGlass" | "warningGlass" | "destructiveGlass";
	}
> = {
	SIGNER: { label: "Signer", variant: "successGlass" },
	NEGOCIER: { label: "Négocier", variant: "warningGlass" },
	REFUSER: { label: "Refuser", variant: "destructiveGlass" },
};

interface Props {
	qa: ProjectAnalysis<QuoteAnalysis.Data>;
	sourceFile?: ProjectFile;
	activeJob?: ProjectJob | null;
	onOpen: () => void;
}

export function DevisAnalyzeCard({ qa, sourceFile, activeJob, onOpen }: Props) {
	const { project, refreshJobs, setAnalyses } = useProject();
	const isError = qa.status === "error";
	const isLoading = qa.status === "pending" || qa.status === "processing";
	const extraction = qa.data?.rawExtraction;
	const total = extraction?.totalTtc;
	const reco = qa.data?.verdict?.recommendation
		? RECO_CONFIG[qa.data.verdict.recommendation]
		: null;

	const stepLabel =
		(activeJob?.status && ANALYSIS_STEP_LABELS[activeJob.status]) ||
		"Analyse en cours...";

	const handleRetry = async () => {
		if (!project?.id) return;
		setAnalyses((prev) =>
			prev.map((a) => (a.id === qa.id ? { ...a, status: "pending" } : a)),
		);
		await apiClient.post(`/projects/${project.id}/retry-analysis/${qa.id}`);
		await refreshJobs();
	};

	return (
		<Callout
			size="lg"
			isClickable={!isLoading && !isError}
			onClick={() => !isLoading && !isError && onOpen()}
		>
			<div className="flex gap-4 items-start w-full">
				{sourceFile?.url && (
					<div
						className={`w-20 aspect-[1/1.414] shrink-0 overflow-hidden rounded${isLoading || isError ? " opacity-60" : ""}`}
					>
						<PdfPreview url={sourceFile.url} maxPages={1} />
					</div>
				)}
				<div className="flex-1 min-w-0 space-y-1">
					{sourceFile && (
						<div className="flex items-center gap-1.5">
							<FileText className="h-3 w-3 text-muted-foreground shrink-0" />
							<Typography
								variant="sm"
								color="muted"
								className="truncate text-[11px]"
							>
								{sourceFile.name}
							</Typography>
						</div>
					)}
					<Typography bold>
						{extraction?.entreprise || "Analyse Devis"}
					</Typography>
					{reco ? (
						<Badge variant={reco.variant} className="w-fit">
							{reco.label}
						</Badge>
					) : isError ? (
						<Badge variant="destructiveGlass" className="w-fit">
							Erreur
						</Badge>
					) : (
						<Badge variant="glass" className="gap-1.5 w-fit">
							{isLoading && <Loader2 className="h-3 w-3 animate-spin" />}
							{isLoading ? stepLabel : "En attente"}
						</Badge>
					)}
					<Typography variant="h3">
						{total && `${total.toLocaleString("fr-FR")} €`}
					</Typography>
					{isError && (
						<Button
							variant="outline"
							size="sm"
							leftIcon={RefreshCw}
							onClick={(e) => {
								e.stopPropagation();
								handleRetry();
							}}
						>
							Réessayer
						</Button>
					)}
				</div>
			</div>
		</Callout>
	);
}
