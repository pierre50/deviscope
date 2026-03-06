"use client";

import type { SimulationAnalysis } from "@deviscope/shared";
import { List } from "@/components/ui/List";
import { Typography } from "@/components/ui/Typography";
import { AnalysisActionCard } from "../../AnalysisActionCard";

interface SimulationDetailAidesProps {
	aidesFinancieres: SimulationAnalysis.AideFinanciere[];
}

export function SimulationDetailAides({
	aidesFinancieres,
}: SimulationDetailAidesProps) {
	const items = aidesFinancieres.map((aide, index: number) => (
		<div key={index} className="flex justify-between items-start w-full">
			<div>
				<Typography variant="p" bold>
					{aide.nom}
				</Typography>
				<Typography variant="sm" color="muted">
					{aide.condition} · {aide.source}
				</Typography>
			</div>
			<Typography variant="p" bold color="primary" className="shrink-0 ml-4">
				{aide.montantMin > 0
					? `${aide.montantMin.toLocaleString("fr-FR")}€ – ${aide.montantMax.toLocaleString("fr-FR")}€`
					: `Jusqu'à ${aide.montantMax.toLocaleString("fr-FR")}€`}
			</Typography>
		</div>
	));
	return (
		<AnalysisActionCard
			title="Aides financières potentielles"
			footer={
				<Typography variant="sm" color="muted" italic>
					* Estimations indicatives · À valider avec France Rénov
				</Typography>
			}
		>
			<List items={items} variant="dot" color="primary" size="sm" />
		</AnalysisActionCard>
	);
}
