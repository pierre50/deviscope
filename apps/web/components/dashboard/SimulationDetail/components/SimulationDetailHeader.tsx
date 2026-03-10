import type { SimulationAnalysis } from "@deviscope/shared";
import { MapPin } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { AnalysisHeaderCard } from "../../AnalysisHeaderCard";

interface SimulationDetailHeaderProps {
	entete?: SimulationAnalysis.Entete;
	createdAt: string;
}

export function SimulationDetailHeader({
	entete,
	createdAt,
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
			title={entete?.titre || "Simulation Budgétaire"}
			subtitle={entete?.syntheseProjet}
			analyzeDate={createdAt}
			badges={badges}
		/>
	);
}
