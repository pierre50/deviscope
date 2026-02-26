"use client";

import type { QuoteAnalysis } from "@deviscope/shared";
import {
	AnalysisVerdictCard,
	type VerdictVariant,
} from "../../AnalysisVerdictCard";

export interface QuoteAnalysisDetailVerdictProps {
	verdict: QuoteAnalysis.Verdict;
	scoreColor: string;
}
export function QuoteAnalysisDetailVerdict({
	scoreColor,
	verdict,
}: QuoteAnalysisDetailVerdictProps) {
	const getVerdictTitle = (score: number) => {
		if (score >= 80) return "Analyse très favorable";
		if (score >= 50) return "Analyse nuancée";
		return "Points de vigilance critiques";
	};
	return (
		<AnalysisVerdictCard
			variant={scoreColor as VerdictVariant}
			title={getVerdictTitle(verdict.globalScore || 0)}
			subtitle="Fiabilité juridique • Précision technique • Justesse du prix"
			content={verdict.expertVerdict}
		/>
	);
}
