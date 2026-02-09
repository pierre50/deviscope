"use client";

import { AlertCircle, CheckCircle2 } from "lucide-react";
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
			columns={2}
			icon={<CheckCircle2 className="h-5 w-5" />}
			footer={
				recommandationFinale.alternatives && (
					<p className="text-xs text-slate-500">
						<span className="font-bold text-slate-400 uppercase text-[10px] mr-2 tracking-wider">
							Alternative :
						</span>
						{recommandationFinale.alternatives}
					</p>
				)
			}
		>
			{/* Colonne 1 : Raisons */}
			<div className="space-y-4">
				<h3 className="text-[11px] font-bold text-emerald-600 uppercase tracking-widest text-left">
					Points déterminants
				</h3>
				<ul className="space-y-3">
					{recommandationFinale.raisons?.map((raison, i) => (
						<li key={i} className="flex items-start gap-2.5">
							<div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
							<span className="text-sm text-slate-700 leading-snug">
								{raison}
							</span>
						</li>
					))}
				</ul>
			</div>

			{/* Colonne 2 : Vigilance */}
			<div className="space-y-4 text-left">
				<h3 className="text-[11px] font-bold text-amber-600 uppercase tracking-widest">
					Précautions à prendre
				</h3>
				<div className="bg-amber-50/50 border border-amber-100 p-4 rounded-lg">
					<ul className="space-y-3">
						{recommandationFinale.conditions?.map((condition, i) => (
							<li
								key={i}
								className="flex items-start gap-2.5 text-sm text-amber-900/80"
							>
								<AlertCircle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
								<span className="italic leading-snug">{condition}</span>
							</li>
						))}
					</ul>
				</div>
			</div>
		</AnalysisActionCard>
	);
}
