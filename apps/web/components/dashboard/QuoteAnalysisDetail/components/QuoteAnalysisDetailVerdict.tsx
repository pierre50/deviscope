import { type QuoteAnalysis, RECOMMENDATION_FR } from "@deviscope/shared";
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
	return (
		<AnalysisVerdictCard
			variant={scoreColor as VerdictVariant}
			title={RECOMMENDATION_FR[verdict.recommendation] ?? "Analyse en cours"}
			subtitle="Fiabilité juridique • Précision technique • Justesse du prix"
			content={verdict.expertVerdict}
		/>
	);
}
