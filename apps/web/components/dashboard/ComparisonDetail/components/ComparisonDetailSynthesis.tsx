"use client";

import { Sparkles } from "lucide-react";

interface ComparisonDetailSynthesisProps {
	syntheseExecutive?: string;
}

export function ComparisonDetailSynthesis({
	syntheseExecutive,
}: ComparisonDetailSynthesisProps) {
	if (!syntheseExecutive) return null;

	return (
		<div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 relative overflow-hidden">
			<div className="flex items-start gap-4">
				{/* Icône Sparkles : on reste sur du Indigo/Slate pour la comparaison (neutre) */}
				<div className="p-3 rounded-xl border border-indigo-100 bg-indigo-50 text-indigo-600 shrink-0">
					<Sparkles className="h-6 w-6" />
				</div>

				<div className="flex-1">
					{/* Le titre fixe ou dynamique selon tes besoins */}
					<h2 className="font-bold text-lg text-slate-900 leading-tight">
						Synthèse de la comparaison
					</h2>

					{/* La petite phrase pédagogique (les 3 piliers de la comparaison) */}
					<p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1 mb-3">
						Équilibre budgétaire • Fiabilité des garanties • Analyse des écarts
					</p>

					{/* Le texte de synthèse */}
					<p className="text-slate-600 leading-relaxed text-sm">
						{syntheseExecutive}
					</p>
				</div>
			</div>
		</div>
	);
}
