"use client";

import { ShieldCheck } from "lucide-react";
import { AnalysisActionCard } from "../../AnalysisActionCard";
import type {
	CategoryControls,
	LegalAudit,
} from "../QuoteAnalysisDetail.types";
import { QuoteAnalysisDetailControls } from "./QuoteAnalysisDetailControls";
import { QuoteAnalysisDetailHealth } from "./QuoteAnalysisDetailHealth";

export interface QuoteAnalysisDetailGarantiesProps {
	categoryControls?: CategoryControls;
	legalAudit: LegalAudit;
}

export function QuoteAnalysisDetailGaranties({
	legalAudit,
	categoryControls,
}: QuoteAnalysisDetailGarantiesProps) {
	return (
		<AnalysisActionCard
			title="Audit de conformité & Garanties"
			icon={ShieldCheck}
		>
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
