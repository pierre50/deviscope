"use client";

import { CircularGauge } from "components/ui/CircularGauge";
import { Award } from "lucide-react";
import type { FinalRanking } from "../ComparisonDetail.types";

interface ComparisonDetailPodiumProps {
	classementFinal: FinalRanking[];
}

export function ComparisonDetailPodium({
	classementFinal,
}: ComparisonDetailPodiumProps) {
	if (!classementFinal || classementFinal.length === 0) return null;

	return (
		<div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
			<div className="p-4 border-b border-slate-100 bg-slate-50/50">
				<h3 className="font-bold text-[11px] text-slate-500 uppercase tracking-widest flex items-center gap-2">
					<Award className="h-3.5 w-3.5" />
					Classement comparatif
				</h3>
			</div>

			<div className="divide-y divide-slate-100">
				{classementFinal.map((item) => {
					const isWinner = item.rang === 1;

					return (
						<div
							key={item.rang}
							className={`flex items-center gap-6 p-5 transition-colors ${
								isWinner ? "bg-slate-50/30" : "hover:bg-slate-50/20"
							}`}
						>
							{/* Rang simple et efficace */}
							<div className="shrink-0 flex flex-col items-center">
								<span
									className={`text-2xl font-black ${
										isWinner ? "text-indigo-600" : "text-slate-300"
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
										<span className="text-[10px] font-bold bg-slate-900 text-white px-2 py-0.5 rounded uppercase tracking-wider">
											Recommandé
										</span>
									)}
								</div>
								<p className="text-sm text-slate-600 leading-relaxed">
									{item.justification}
								</p>
							</div>

							{/* Donnée chiffrée (Score) */}
							<div className="shrink-0">
								<CircularGauge score={item.note * 10} size="sm" />
							</div>
						</div>
					);
				})}
			</div>
		</div>
	);
}
