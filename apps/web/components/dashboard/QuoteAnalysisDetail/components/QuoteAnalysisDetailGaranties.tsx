"use client";

import type { QuoteAnalysis } from "@deviscope/shared";
import { Calendar, CalendarCheck, CalendarX } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Callout } from "@/components/ui/Callout";
import { Typography } from "@/components/ui/Typography";
import { AnalysisActionCard } from "../../AnalysisActionCard";
import { QuoteAnalysisDetailControls } from "./QuoteAnalysisDetailControls";
import { QuoteAnalysisDetailHealth } from "./QuoteAnalysisDetailHealth";

export interface QuoteAnalysisDetailGarantiesProps {
	categoryControls?: QuoteAnalysis.CategoryControls;
	legalAudit: QuoteAnalysis.LegalAudit;
	rawExtraction: QuoteAnalysis.RawExtraction;
	className?: string;
}

function formatDate(dateStr: string | null | undefined): string {
	if (!dateStr) return "—";
	const d = new Date(dateStr);
	if (Number.isNaN(d.getTime())) return dateStr;
	return d.toLocaleDateString("fr-FR", {
		day: "2-digit",
		month: "long",
		year: "numeric",
	});
}

export function QuoteAnalysisDetailGaranties({
	legalAudit,
	categoryControls,
	rawExtraction,
	className,
}: QuoteAnalysisDetailGarantiesProps) {
	const { expirationDate } = rawExtraction;
	const hasValidite = !!expirationDate;
	const isExpired = expirationDate
		? new Date(expirationDate) < new Date()
		: false;

	return (
		<AnalysisActionCard
			title="Audit de conformité & Garanties"
			className={className}
		>
			<div className="flex flex-col gap-5">
				<QuoteAnalysisDetailHealth legalAudit={legalAudit} />

				{/* Validité du devis */}
				{hasValidite ? (
					<Callout
						variant="minimal"
						icon={isExpired ? CalendarX : CalendarCheck}
						iconVariant={isExpired ? "error" : "success"}
					>
						<div className="flex justify-between items-center">
							<Typography variant="h3">Validité du devis</Typography>
							{isExpired && <Badge variant="destructiveGlass">Expiré</Badge>}
						</div>
						<Typography variant="p">
							{isExpired
								? `Devis expiré le ${formatDate(expirationDate)}`
								: `Valide jusqu'au ${formatDate(expirationDate)}`}
						</Typography>
					</Callout>
				) : (
					<Callout variant="minimal" icon={Calendar} iconVariant="muted">
						<Typography variant="h3">Validité du devis</Typography>
						<Typography variant="p" color="muted">
							Non précisée
						</Typography>
					</Callout>
				)}

				<QuoteAnalysisDetailControls
					categoryControls={categoryControls}
					legalAudit={legalAudit}
				/>
			</div>
		</AnalysisActionCard>
	);
}
