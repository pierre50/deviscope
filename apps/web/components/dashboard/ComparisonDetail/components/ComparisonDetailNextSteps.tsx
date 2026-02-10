"use client";

import { ArrowRight } from "lucide-react";
import { AnalysisActionCard } from "../../AnalysisActionCard";

interface ComparisonDetailNextStepsProps {
	nextSteps: string[];
}

export function ComparisonDetailNextSteps({
	nextSteps,
}: ComparisonDetailNextStepsProps) {
	if (!nextSteps?.length) return null;

	return (
		<AnalysisActionCard
			title="Plan d'action conseillé"
			footer={
				<p className="text-[10px] text-primary font-bold uppercase tracking-widest flex items-center gap-2">
					<span className="w-1 h-1 rounded-full bg-primary" />
					Accompagnement Deviscope activé
				</p>
			}
		>
			{nextSteps.map((step, i) => (
				<div
					key={i}
					className="group flex items-start gap-4 rounded-[var(--radius)] transition-colors hover:bg-slate-50"
				>
					<div className="flex-shrink-0 w-8 h-8 rounded-[var(--radius)] bg-indigo-50 border border-indigo-100 flex items-center justify-center">
						<span className="text-xs font-black text-primary">0{i + 1}</span>
					</div>
					<div className="flex-1">
						<p className="text-sm text-slate-600 leading-relaxed pt-1">
							{step}
						</p>
					</div>
					<ArrowRight className="h-3 w-3 text-slate-300 mt-2 opacity-0 group-hover:opacity-100 transition-opacity" />
				</div>
			))}
		</AnalysisActionCard>
	);
}
