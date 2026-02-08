"use client";

import { Sparkles } from "lucide-react";
import type { Verdict } from "../QuoteAnalysisDetail.types";

export interface QuoteAnalysisDetailVerdictProps {
	verdict: Verdict;
	scoreColor: string; // "emerald", "amber", "red"
}
export function QuoteAnalysisDetailVerdict({
	scoreColor,
	verdict,
}: QuoteAnalysisDetailVerdictProps) {
	// 1. On définit un titre qui donne du sens au score

	const bgColors: Record<string, string> = {
		emerald: "bg-emerald-50 text-emerald-600 border-emerald-100",
		amber: "bg-amber-50 text-amber-600 border-amber-100",
		red: "bg-red-50 text-red-600 border-red-100",
	};

	// On récupère le style correspondant, ou un défaut (amber) si scoreColor est bizarre
	const currentStyle = bgColors[scoreColor] || bgColors.amber;

	const getVerdictTitle = (score: number) => {
		if (score >= 80) return "Analyse très favorable";
		if (score >= 50) return "Analyse nuancée";
		return "Points de vigilance critiques";
	};

	return (
		<div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
			<div className="flex items-start gap-4">
				<div className={`p-3 rounded-xl border ${currentStyle}`}>
					<Sparkles className="h-6 w-6" />
				</div>

				<div className="flex-1">
					{/* Le titre dynamique */}
					<h2 className="font-bold text-lg text-slate-900 leading-tight">
						{getVerdictTitle(verdict.globalScore || 0)}
					</h2>

					{/* 2. LA PETITE PHRASE PÉDAGOGIQUE ICI */}
					<p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1 mb-3">
						Fiabilité juridique • Précision technique • Justesse du prix
					</p>

					<p className="text-slate-600 leading-relaxed text-sm">
						{verdict.expertVerdict}
					</p>
				</div>
			</div>
		</div>
	);
}
