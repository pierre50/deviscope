"use client";

import { CircularGauge } from "components/ui/CircularGauge";
import { StatusBadge } from "components/ui/StatusBadge";
import { Badge } from "@/components/ui/Badge";
import { AnalysisHeaderCard } from "../../AnalysisHeaderCard";
import type {
	LegalAudit,
	RawExtraction,
	TechnicalAnalysis,
} from "../QuoteAnalysisDetail.types";

export interface QuoteAnalysisDetailHeaderProps {
	legalAudit: LegalAudit;
	rawExtraction: RawExtraction;
	technicalAnalysis: TechnicalAnalysis;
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
						<Badge variant="successGlass">Certifié RGE</Badge>
					)}
					<StatusBadge status={legalAudit.insuranceMention} label="Assurance" />
					<Badge variant="glass">Prix {technicalAnalysis.priceFeeling}</Badge>
				</>
			}
		/>
	);
}
