"use client";

import type { QuoteAnalysis } from "@deviscope/shared";
import { StatusBadge } from "components/ui/StatusBadge";
import { Badge } from "@/components/ui/Badge";
import { AnalysisHeaderCard } from "../../AnalysisHeaderCard";

export interface QuoteAnalysisDetailHeaderProps {
	legalAudit: QuoteAnalysis.LegalAudit;
	rawExtraction: QuoteAnalysis.RawExtraction;
	technicalAnalysis: QuoteAnalysis.TechnicalAnalysis;
	globalScore: number;
}

export function QuoteAnalysisDetailHeader({
	legalAudit,
	rawExtraction,
	technicalAnalysis,
	globalScore,
}: QuoteAnalysisDetailHeaderProps) {
	return (
		<AnalysisHeaderCard
			title="Analyse de devis"
			subtitle={legalAudit.companyName || rawExtraction.entreprise}
			score={globalScore}
			badges={
				<>
					<StatusBadge status={legalAudit.siretValid} label="SIRET" />
					{legalAudit.isRge && (
						<StatusBadge status={true} label="Certifié RGE" />
					)}
					<StatusBadge status={legalAudit.insuranceMention} label="Assurance" />
					<Badge variant="glass">Prix {technicalAnalysis.priceFeeling}</Badge>
				</>
			}
		/>
	);
}
