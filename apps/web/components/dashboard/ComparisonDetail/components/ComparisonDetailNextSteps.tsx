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
		<AnalysisActionCard
			title="Plan d'action conseillé"
			footer={
				<Typography variant="xs" color="primary">
					<span className="w-1 h-1 rounded-full bg-primary" />
					Accompagnement Deviscope activé
				</Typography>
			}
		>
			<List variant="number" items={nextSteps} color="primary" />
		</AnalysisActionCard>
	);
}
