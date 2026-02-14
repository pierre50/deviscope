"use client";

import { Lightbulb } from "lucide-react";
import { List } from "@/components/ui/List";
import { Typography } from "@/components/ui/Typography";
import { AnalysisActionCard } from "../../AnalysisActionCard";

interface SimulationDetailAdviceProps {
	conseils: string[];
}

export function SimulationDetailAdvice({
	conseils,
}: SimulationDetailAdviceProps) {
	return (
		<AnalysisActionCard
			title="Conseils de l'expert"
			icon={Lightbulb}
			variant="emerald"
		>
			{conseils.length > 0 ? (
				<List
					items={conseils}
					color="primary"
					variant="number"
				/>
			) : (
				<Typography color="muted">
					Aucun conseil spécifique fourni pour ce projet.
				</Typography>
			)}
		</AnalysisActionCard>
	);
}
