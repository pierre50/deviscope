"use client";

import { List } from "@/components/ui/List";
import { Typography } from "@/components/ui/Typography";
import { AnalysisActionCard } from "../../AnalysisActionCard";

interface ComparisonDetailNextStepsProps {
	nextSteps: string[];
}

export function ComparisonDetailNextSteps({
	nextSteps,
}: ComparisonDetailNextStepsProps) {
	if (!nextSteps?.length) return null;

	return (
		<AnalysisActionCard title="Plan d'action conseillé">
			<List variant="number" items={nextSteps} color="primary" />
		</AnalysisActionCard>
	);
}
