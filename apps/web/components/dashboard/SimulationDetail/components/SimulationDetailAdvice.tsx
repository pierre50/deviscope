"use client";

import { Lightbulb } from "lucide-react";
import { AnalysisActionCard } from "../../AnalysisActionCard";

interface SimulationDetailAdviceProps {
	conseils: string[];
}

export function SimulationDetailAdvice({
	conseils,
}: SimulationDetailAdviceProps) {
	return (
		<AnalysisActionCard
			title="Conseils de l'expert"
			icon={<Lightbulb className="h-5 w-5 text-emerald-500" />}
			variant="emerald"
		>
			{conseils.length > 0 ? (
				<ul className="space-y-4">
					{conseils.map((c, i) => (
						<li key={i} className="flex gap-4 items-start group">
							<span className="flex-shrink-0 flex items-center justify-center w-6 h-6 rounded-lg bg-emerald-100 text-emerald-700 text-[11px] font-black border border-emerald-200 group-hover:bg-emerald-200 transition-colors">
								{i + 1}
							</span>
							<p className="text-sm text-emerald-900 leading-relaxed font-medium pt-0.5">
								{c}
							</p>
						</li>
					))}
				</ul>
			) : (
				<p className="text-sm italic text-emerald-600/70">
					Aucun conseil spécifique fourni pour ce projet.
				</p>
			)}
		</AnalysisActionCard>
	);
}
