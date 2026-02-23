"use client";

import { MapPin } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { AnalysisHeaderCard } from "../../AnalysisHeaderCard";
import type {
	SimulationData,
	SimulationMetadata,
} from "../SimulationDetail.types";

interface SimulationDetailHeaderProps {
	data?: SimulationData;
	metadata?: SimulationMetadata;
}

export function SimulationDetailHeader({ data }: SimulationDetailHeaderProps) {
	const confidence = Math.round((data?.fiabilite?.indice ?? 0) * 100);
	const badges = (
		<>
			{data?.entete?.localisationStylisee && (
				<Badge variant="glass" className="gap-1.5">
					<MapPin className="h-3 w-3 text-primary" />
					{data?.entete?.localisationStylisee}
				</Badge>
			)}
		</>
	);

	return (
		<AnalysisHeaderCard
			title={data?.entete?.titreMetier || "Simulation Budgétaire"}
			description={data?.entete?.syntheseProjet}
			score={confidence}
			scoreLabel="Indice de Fiabilité"
			badges={badges}
		/>
	);
}
