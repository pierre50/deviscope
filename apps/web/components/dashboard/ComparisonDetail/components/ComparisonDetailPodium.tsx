"use client";

import { CircularGauge } from "components/ui/CircularGauge";
import { Award } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { AnalysisActionCard } from "../../AnalysisActionCard";
import type { FinalRanking } from "../ComparisonDetail.types";

interface ComparisonDetailPodiumProps {
	classementFinal: FinalRanking[];
}

export function ComparisonDetailPodium({
	classementFinal,
}: ComparisonDetailPodiumProps) {
	if (!classementFinal || classementFinal.length === 0) return null;

	return (
		<AnalysisActionCard
			title="Classement comparatif"
			icon={<Award className="h-5 w-5 text-slate-400" />}
			noPadding
		>
			<div className="divide-y divide-slate-100">
				{classementFinal.map((item) => {
					const isWinner = item.rang === 1;

					return (
						<div
							key={item.rang}
							className={`flex items-center gap-6 p-5 transition-colors ${
								isWinner ? "bg-slate-50/40" : "hover:bg-slate-50/20"
							}`}
						>
							{/* Rang stylisé */}
							<div className="shrink-0 flex flex-col items-center min-w-[32px]">
								<span
									className={`text-2xl font-black ${
										isWinner ? "text-primary" : "text-slate-300"
									}`}
								>
									{item.rang}
								</span>
							</div>

							{/* Contenu textuel */}
							<div className="flex-1 min-w-0">
								<div className="flex items-center gap-2 mb-1">
									<h4 className="font-bold text-slate-900 truncate">
										{item.devis}
									</h4>
									{isWinner && (
										<Badge variant="default" size="xs">
											Recommandé
										</Badge>
									)}
								</div>
								<p className="text-sm text-slate-600 leading-relaxed line-clamp-2 md:line-clamp-none">
									{item.justification}
								</p>
							</div>

							{/* Score visuel */}
							<div className="shrink-0">
								<CircularGauge score={item.note * 10} size="sm" />
							</div>
						</div>
					);
				})}
			</div>
		</AnalysisActionCard>
	);
}
