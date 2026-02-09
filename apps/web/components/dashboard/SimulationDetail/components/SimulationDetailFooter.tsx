"use client";

import { ClipboardCheck, Target } from "lucide-react";
import { AnalysisActionCard } from "../../AnalysisActionCard";
import type { ReliabilityInfo } from "../SimulationDetail.types";

interface SimulationDetailFooterProps {
	reliability?: ReliabilityInfo;
}

export function SimulationDetailFooter({
	reliability,
}: SimulationDetailFooterProps) {
	// Si pas de facteurs limitants, on n'affiche pas de bloc inutile
	if (!reliability?.facteursLimitants?.length) return null;

	return (
		<AnalysisActionCard
			title="Note de l'expert AI"
			icon={<Target className="h-5 w-5 text-slate-400" />}
			variant="neutral"
		>
			<div className="grid grid-cols-1 md:grid-cols-2 gap-8">
				{/* Bloc Limites de l'analyse (Dynamique !) */}
				<div>
					<h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-3">
						Limites de précision
					</h4>
					<ul className="space-y-2">
						{reliability.facteursLimitants.map((facteur, i) => (
							<li
								key={i}
								className="flex items-start gap-2 text-xs text-slate-600 font-medium"
							>
								<span className="text-primary mt-0.5">•</span>
								{facteur}
							</li>
						))}
					</ul>
				</div>

				{/* Bloc Recommandation métier */}
				<div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
					<h4 className="text-[10px] font-black uppercase text-slate-900 tracking-widest mb-2 flex items-center gap-2">
						<ClipboardCheck className="h-3.5 w-3.5 text-primary" />
						Conseil Deviscope
					</h4>
					<p className="text-[11px] text-slate-500 leading-relaxed italic">
						Cette simulation constitue une base de négociation. Nous vous
						recommandons d'utiliser notre outil de comparaison dès réception de
						vos premiers devis pour affiner ce budget.
					</p>
				</div>
			</div>
		</AnalysisActionCard>
	);
}
