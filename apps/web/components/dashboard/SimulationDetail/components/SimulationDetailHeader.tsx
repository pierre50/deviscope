"use client";

import { MapPin, Wrench } from "lucide-react";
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

export function SimulationDetailHeader({
	data,
	metadata,
}: SimulationDetailHeaderProps) {
	// 1. Préparation des données
	const confidence = data?.fiabilite?.indice ?? metadata?.confidenceIndex ?? 0;

	const getConfidenceStatus = (score: number) => {
		if (score >= 80)
			return { label: "Haute Précision", color: "text-emerald-400" };
		if (score >= 50)
			return { label: "Estimation Standard", color: "text-amber-400" };
		return { label: "Données Limitées", color: "text-red-400" };
	};

	const status = getConfidenceStatus(confidence);

	// 2. Construction des Badges
	const badges = (
		<>
			<Badge variant="primaryGlass" className="gap-1.5">
				<Wrench className="h-3 w-3" />
				{metadata?.domain || "Expertise Technique"}
			</Badge>
			{(data?.entete?.localisationStylisee || metadata?.location) && (
				<Badge variant="glass" className="gap-1.5">
					<MapPin className="h-3 w-3 text-primary" />
					{data?.entete?.localisationStylisee || metadata?.location}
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
			scoreBottomDetail={
				<span
					className={`text-[9px] font-black uppercase tracking-widest ${status.color}`}
				>
					{status.label}
				</span>
			}
		/>
	);
}
