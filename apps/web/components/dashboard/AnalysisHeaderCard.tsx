"use client";

import { CircularGauge } from "components/ui/CircularGauge";
import type { ReactNode } from "react";

interface AnalysisHeaderCardProps {
	title: string;
	subtitle?: string;
	score: number;
	scoreLabel?: string;
	description?: string;
	scoreBottomDetail?: ReactNode;
	badges?: ReactNode;
	variant?: "primary";
}

export function AnalysisHeaderCard({
	title,
	subtitle,
	score,
	description,
	scoreLabel = "Score Global",
	scoreBottomDetail,
	badges,
	variant = "primary",
}: AnalysisHeaderCardProps) {
	const glowColor =
		variant === "primary" ? "bg-primary/10" : "bg-indigo-500/10";

	return (
		<div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-xl p-8 text-white shadow-xl relative overflow-hidden">
			{/* Effet de lumière premium */}
			<div
				className={`absolute top-0 right-0 w-64 h-64 ${glowColor} rounded-full blur-3xl -mr-32 -mt-32`}
			/>

			<div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
				<div className="flex-1">
					<h1 className="text-3xl font-black tracking-tight mb-1">{title}</h1>
					{subtitle && (
						<p className="text-slate-400 text-lg font-medium mb-6 uppercase tracking-wider">
							{subtitle}
						</p>
					)}

					{description && (
						<div className="mb-8 py-2">
							<p className="text-slate-400 text-sm md:text-base leading-relaxed max-w-2xl font-medium italic border-l-2 border-indigo-500/30 pl-5">
								{description}
							</p>
						</div>
					)}

					<div className="flex flex-wrap gap-3">{badges}</div>
				</div>

				<div className="flex flex-col items-center gap-2 shrink-0">
					<CircularGauge score={score} size="lg" />
					<div className="text-center">
						<span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
							{scoreLabel}
						</span>
						{scoreBottomDetail && (
							<div className="mt-1">{scoreBottomDetail}</div>
						)}
					</div>
				</div>
			</div>
		</div>
	);
}
