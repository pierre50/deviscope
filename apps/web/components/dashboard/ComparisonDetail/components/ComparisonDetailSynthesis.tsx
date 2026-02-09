"use client";

import { AnalysisVerdictCard } from "../../AnalysisVerdictCard";

interface ComparisonDetailSynthesisProps {
	syntheseExecutive?: string;
}

export function ComparisonDetailSynthesis({
	syntheseExecutive,
}: ComparisonDetailSynthesisProps) {
	if (!syntheseExecutive) return null;

	return (
		<AnalysisVerdictCard
			title="Synthèse de la comparaison"
			subtitle="Équilibre budgétaire • Fiabilité des garanties • Analyse des écarts"
			content={syntheseExecutive}
		/>
	);
}
