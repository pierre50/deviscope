"use client";

import type { QuoteAnalysis } from "@deviscope/shared";
import { AnalysisActionCard } from "../../AnalysisActionCard";
import { QuoteAnalysisDetailControls } from "./QuoteAnalysisDetailControls";
import { QuoteAnalysisDetailHealth } from "./QuoteAnalysisDetailHealth";

export interface QuoteAnalysisDetailGarantiesProps {
	categoryControls?: QuoteAnalysis.CategoryControls;
	legalAudit: QuoteAnalysis.LegalAudit;
}

export function QuoteAnalysisDetailGaranties({
	legalAudit,
	categoryControls,
}: QuoteAnalysisDetailGarantiesProps) {
	return (
		<AnalysisActionCard title="Audit de conformité & Garanties">
			<div className="flex flex-col gap-5">
				<QuoteAnalysisDetailHealth legalAudit={legalAudit} />

				<QuoteAnalysisDetailControls
					categoryControls={categoryControls}
					legalAudit={legalAudit}
				/>
			</div>
		</AnalysisActionCard>
	);
}
