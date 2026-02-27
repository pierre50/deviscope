"use client";

import type { ComparisonAnalysis } from "@deviscope/shared";
import { Badge } from "@/components/ui/Badge";
import { Typography } from "@/components/ui/Typography";
import { AnalysisHeaderCard } from "../../AnalysisHeaderCard";

interface ComparisonDetailHeaderProps {
	classementFinal: ComparisonAnalysis.FinalRanking[];
	analyseParDevis: ComparisonAnalysis.DevisDetailedAnalysis[];
}

export function ComparisonDetailHeader({
	classementFinal,
	analyseParDevis,
}: ComparisonDetailHeaderProps) {
	const topDevis = classementFinal?.[0];

	return (
		<AnalysisHeaderCard
			title="Synthèse de l'Audit"
			subtitle={`${analyseParDevis.length} propositions analysées`}
			score={topDevis ? topDevis.note * 10 : 0}
			scoreLabel="Meilleur Score"
			scoreBottomDetail={
				topDevis && (
					<Typography color="primary" bold truncate className="max-w-[140px]">
						{topDevis.devis}
					</Typography>
				)
			}
			badges={
				<>
					<Badge variant="primaryGlass">Audit Multicritères</Badge>
					<Badge variant="glass">
						Màj le {new Date().toLocaleDateString("fr-FR")}
					</Badge>
				</>
			}
		/>
	);
}
