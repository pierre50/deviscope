"use client";

import { AlertCircle, CheckCircle2 } from "lucide-react";
import type { FinalRecommendation } from "../ComparisonDetail.types";

interface ComparisonDetailRecommendationProps {
	recommandationFinale?: FinalRecommendation;
}
export function ComparisonDetailRecommendation({
	recommandationFinale,
}: ComparisonDetailRecommendationProps) {
	if (!recommandationFinale?.devisRecommande) return null;

	return (
		<div className="bg-white rounded-xl border border-emerald-200 shadow-sm overflow-hidden">
			{/* Header : Style "Intelligence", Noir & Gras, mais fond émeraude très léger */}
			<div className="p-4 border-b border-emerald-100 bg-emerald-50/30 flex items-center justify-between">
				<div className="flex items-center gap-3">
					<CheckCircle2 className="h-5 w-5 text-emerald-600" />
					<h2 className="font-bold text-slate-900">
						Notre recommandation : {recommandationFinale.devisRecommande}
					</h2>
				</div>
			</div>

			<div className="p-6">
				<div className="grid grid-cols-1 md:grid-cols-2 gap-8">
					{/* Colonne : Pourquoi ce choix ? */}
					{recommandationFinale.raisons &&
						recommandationFinale.raisons.length > 0 && (
							<div className="space-y-4">
								<h3 className="text-[11px] font-bold text-emerald-600 uppercase tracking-widest">
									Points déterminants
								</h3>
								<ul className="space-y-3">
									{recommandationFinale.raisons.map((raison, i) => (
										<li key={i} className="flex items-start gap-2.5">
											<div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
											<span className="text-sm text-slate-700 leading-snug">
												{raison}
											</span>
										</li>
									))}
								</ul>
							</div>
						)}

					{/* Colonne : Vigilance (Optionnel) */}
					{recommandationFinale.conditions &&
						recommandationFinale.conditions.length > 0 && (
							<div className="space-y-4">
								<h3 className="text-[11px] font-bold text-amber-600 uppercase tracking-widest">
									Précautions à prendre
								</h3>
								<div className="bg-amber-50/50 border border-amber-100 p-4 rounded-lg">
									<ul className="space-y-3">
										{recommandationFinale.conditions.map((condition, i) => (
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
						)}
				</div>

				{recommandationFinale.alternatives && (
					<div className="mt-6 pt-6 border-t border-slate-100">
						<p className="text-xs text-slate-500">
							<span className="font-bold text-slate-400 uppercase text-[10px] mr-2 tracking-wider">
								Alternative :
							</span>
							{recommandationFinale.alternatives}
						</p>
					</div>
				)}
			</div>
		</div>
	);
}
