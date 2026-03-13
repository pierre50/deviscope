"use client";

import type { ProjectAnalysis, ProjectFile, QuoteAnalysis } from "@deviscope/shared";
import { FileText, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Callout } from "@/components/ui/Callout";
import { PdfPreview } from "@/components/ui/PdfPreview";
import { Typography } from "@/components/ui/Typography";

const RECO_CONFIG: Record<
	QuoteAnalysis.Recommendation,
	{ label: string; variant: "successGlass" | "warningGlass" | "destructiveGlass" }
> = {
	SIGNER: { label: "Signer", variant: "successGlass" },
	NEGOCIER: { label: "Négocier", variant: "warningGlass" },
	REFUSER: { label: "Refuser", variant: "destructiveGlass" },
};

const STATUS_LABEL: Record<string, string> = {
	pending: "En attente",
	processing: "En analyse",
	done: "Analysé",
	error: "Erreur",
};

interface Props {
	qa: ProjectAnalysis<QuoteAnalysis.Data>;
	sourceFile?: ProjectFile;
	onOpen: () => void;
}

export function DevisAnalyzeCard({ qa, sourceFile, onOpen }: Props) {
	const isLoading = qa.status === "pending" || qa.status === "processing";
	const extraction = qa.data?.rawExtraction;
	const total = extraction?.totalTtc;
	const reco = qa.data?.verdict?.recommendation
		? RECO_CONFIG[qa.data.verdict.recommendation]
		: null;

	return (
		<Callout size="lg" isClickable={!isLoading} onClick={() => !isLoading && onOpen()}>
			<div className="flex gap-4 items-start w-full">
				{sourceFile?.url && (
					<div
						className={`w-20 aspect-[1/1.414] shrink-0 overflow-hidden rounded${isLoading ? " opacity-60" : ""}`}
					>
						<PdfPreview url={sourceFile.url} maxPages={1} />
					</div>
				)}
				<div className="flex-1 min-w-0 space-y-1">
					{sourceFile && (
						<div className="flex items-center gap-1.5">
							<FileText className="h-3 w-3 text-muted-foreground shrink-0" />
							<Typography variant="sm" color="muted" className="truncate text-[11px]">
								{sourceFile.name}
							</Typography>
						</div>
					)}
					<Typography bold>{extraction?.entreprise || "Analyse Devis"}</Typography>
					{reco ? (
						<Badge variant={reco.variant} className="w-fit">
							{reco.label}
						</Badge>
					) : (
						<Badge variant="glass" className="gap-1.5 w-fit">
							{isLoading && <Loader2 className="h-3 w-3 animate-spin" />}
							{STATUS_LABEL[qa.status ?? "pending"]}
						</Badge>
					)}
					<Typography variant="h3">
						{total && `${total.toLocaleString("fr-FR")} €`}
					</Typography>
				</div>
			</div>
		</Callout>
	);
}
