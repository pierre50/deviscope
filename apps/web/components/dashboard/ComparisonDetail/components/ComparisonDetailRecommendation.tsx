"use client";

import { CheckCircle2 } from "lucide-react";
import { Callout } from "@/components/ui/Callout";
import { List } from "@/components/ui/List";
import { Typography } from "@/components/ui/Typography";
import { AnalysisActionCard } from "../../AnalysisActionCard";
import type { FinalRecommendation } from "../ComparisonDetail.types";

interface ComparisonDetailRecommendationProps {
	recommandationFinale?: FinalRecommendation;
}
export function ComparisonDetailRecommendation({
	recommandationFinale,
}: ComparisonDetailRecommendationProps) {
	if (!recommandationFinale?.devisRecommande) return null;

	return (
		<AnalysisActionCard
			title={`Notre recommandation : ${recommandationFinale.devisRecommande}`}
			variant="emerald"
			icon={CheckCircle2}
			footer={
				recommandationFinale.alternatives && (
					<Typography variant="p">
						<span className="font-bold">Alternative :</span>
						{recommandationFinale.alternatives}
					</Typography>
				)
			}
		>
			<div className="flex gap-3">
				{/* Colonne 1 : Raisons */}
				<div className="space-y-4 flex-1">
					<Typography variant="p">Points déterminants</Typography>
					{recommandationFinale.raisons && (
						<List items={recommandationFinale.raisons} />
					)}
				</div>

				{/* Colonne 2 : Vigilance */}
				<div className="space-y-4 flex-1">
					<Typography variant="p">Précautions à prendre</Typography>
					{recommandationFinale.conditions && (
						<List
							items={recommandationFinale.conditions}
						/>
					)}
				</div>
			</div>
		</AnalysisActionCard>
	);
}
