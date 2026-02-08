"use client";

import { ArrowRight } from "lucide-react";

interface ComparisonDetailNextStepsProps {
	nextSteps: string[];
}

export function ComparisonDetailNextSteps({
	nextSteps,
}: ComparisonDetailNextStepsProps) {
	if (!nextSteps || nextSteps.length === 0) return null;

	return (
		<div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
			<div className="p-4 border-b border-slate-100 bg-slate-50/50">
				<h2 className="font-bold text-slate-900">Plan d'action conseillé</h2>
			</div>

			<div className="p-5">
				<div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
					{nextSteps.map((step, i) => (
						<div
							key={i}
							className="group flex items-start gap-4 p-2 rounded-lg transition-colors hover:bg-slate-50"
						>
							{/* Chiffre stylisé - Plus d'autorité, moins "enfantin" */}
							<div className="flex-shrink-0 w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center">
								<span className="text-xs font-black text-indigo-600">
									0{i + 1}
								</span>
							</div>

							<div className="flex-1">
								<p className="text-sm text-slate-600 leading-relaxed pt-1">
									{step}
								</p>
							</div>

							<ArrowRight className="h-3 w-3 text-slate-300 mt-2 opacity-0 group-hover:opacity-100 transition-opacity" />
						</div>
					))}
				</div>
			</div>

			{/* Footer subtil pour fermer le bloc */}
			<div className="px-5 py-3 bg-indigo-50/30 border-t border-indigo-50">
				<p className="text-[10px] text-indigo-400 font-bold uppercase tracking-widest flex items-center gap-2">
					<span className="w-1 h-1 rounded-full bg-indigo-400" />
					Accompagnement Deviscope activé
				</p>
			</div>
		</div>
	);
}
