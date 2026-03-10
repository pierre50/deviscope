import type { ComparisonAnalysis } from "@deviscope/shared";
import { Badge } from "@/components/ui/Badge";
import { Typography } from "@/components/ui/Typography";
import { AnalysisHeaderCard } from "../../AnalysisHeaderCard";

interface ComparisonDetailHeaderProps {
	classementFinal: ComparisonAnalysis.FinalRanking[];
	analyseParDevis: ComparisonAnalysis.DevisDetailedAnalysis[];
	createdAt: string;
}

export function ComparisonDetailHeader({
	classementFinal,
	analyseParDevis,
	createdAt,
}: ComparisonDetailHeaderProps) {
	const topDevis = classementFinal?.[0];
	const winnerHighlight = topDevis ? (
		<div className="flex items-center gap-2">
			<Typography variant="h1" color="primary">
				{topDevis.devis}{" "}
			</Typography>
			<Badge variant="primary">Meilleur Choix</Badge>
		</div>
	) : null;

	return (
		<AnalysisHeaderCard
			title="Synthèse de l'Audit"
			highlight={winnerHighlight}
			subtitle={`${analyseParDevis.length} propositions analysées`}
			scoreLabel="Meilleur Score"
			analyzeDate={createdAt}
		/>
	);
}
