"use client";

import { Badge } from "@/components/ui/Badge";
import { AnalysisHeaderCard } from "../../AnalysisHeaderCard";
import type {
	DevisDetailedAnalysis,
	FinalRanking,
} from "../ComparisonDetail.types";

interface ComparisonDetailHeaderProps {
	classementFinal: FinalRanking[]; // C'est un tableau de rankings
	analyseParDevis: DevisDetailedAnalysis[];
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
					<p className="text-sm font-bold text-primary truncate max-w-[140px]">
						{topDevis.devis}
					</p>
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
