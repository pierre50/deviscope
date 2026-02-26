"use client";

import type { SimulationAnalysis } from "@deviscope/shared";
import { MapPin } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { AnalysisHeaderCard } from "../../AnalysisHeaderCard";

interface SimulationDetailHeaderProps {
	entete?: SimulationAnalysis.Entete;
}

export function SimulationDetailHeader({
	entete,
}: SimulationDetailHeaderProps) {
	const badges = (
		<>
			{entete?.localisationStylisee && (
				<Badge variant="glass" className="gap-1.5">
					<MapPin className="h-3 w-3 text-primary" />
					{entete?.localisationStylisee}
				</Badge>
			)}
		</>
	);

	return (
		<AnalysisHeaderCard
			title={entete?.titreMetier || "Simulation Budgétaire"}
			description={entete?.syntheseProjet}
			badges={badges}
		/>
	);
}
