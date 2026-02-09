"use client";

import { type LucideIcon, Sparkles } from "lucide-react";
import type { ReactNode } from "react";

export type VerdictVariant = "emerald" | "amber" | "red" | "indigo";

interface AnalysisVerdictCardProps {
	title: string;
	subtitle: string; // La phrase pédagogique (les 3 piliers)
	content: string | ReactNode;
	variant?: VerdictVariant;
	icon?: LucideIcon;
}

export function AnalysisVerdictCard({
	title,
	subtitle,
	content,
	variant = "indigo",
	icon: Icon = Sparkles,
}: AnalysisVerdictCardProps) {
	const styles: Record<VerdictVariant, string> = {
		emerald:
			"bg-emerald-50 text-emerald-600 border-emerald-100 ring-emerald-500/10",
		amber: "bg-amber-50 text-amber-600 border-amber-100 ring-amber-500/10",
		red: "bg-red-50 text-red-600 border-red-100 ring-red-500/10",
		indigo: "bg-indigo-50 text-primary border-indigo-100 ring-indigo-500/10",
	};

	const currentStyle = styles[variant];

	return (
		<div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 relative overflow-hidden group">
			{/* Décoration subtile en arrière-plan */}
			<div
				className={`absolute top-0 right-0 w-32 h-32 opacity-5 rounded-full -mr-16 -mt-16 transition-transform group-hover:scale-110 duration-500 ${currentStyle.split(" ")[0]}`}
			/>

			<div className="flex items-start gap-5 relative z-10">
				{/* Icône Container */}
				<div
					className={`p-3 rounded-xl border shadow-sm shrink-0 ${currentStyle}`}
				>
					<Icon className="h-6 w-6" />
				</div>

				<div className="flex-1">
					<h2 className="font-bold text-lg text-slate-900 leading-tight">
						{title}
					</h2>

					{/* Phrase Pédagogique */}
					<p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1.5 mb-3 flex items-center gap-2">
						{subtitle}
					</p>

					{/* Contenu */}
					<div className="text-slate-600 leading-relaxed text-sm font-medium">
						{content}
					</div>
				</div>
			</div>
		</div>
	);
}
