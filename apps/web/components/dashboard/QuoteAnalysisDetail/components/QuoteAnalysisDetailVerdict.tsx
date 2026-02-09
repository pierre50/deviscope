"use client";

import {
	AnalysisVerdictCard,
	type VerdictVariant,
} from "../../AnalysisVerdictCard";
import type { Verdict } from "../QuoteAnalysisDetail.types";

export interface QuoteAnalysisDetailVerdictProps {
	verdict: Verdict;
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
