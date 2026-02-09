"use client";

import type { ReactNode } from "react";

export type ActionVariant = "neutral" | "emerald" | "indigo" | "amber";

interface AnalysisActionCardProps {
	title: string;
	icon?: ReactNode;
	variant?: ActionVariant;
	columns?: 1 | 2;
	children: ReactNode;
	footer?: ReactNode;
	noPadding?: boolean;
}

export function AnalysisActionCard({
	title,
	icon,
	variant = "neutral",
	columns = 1,
	children,
	footer,
	noPadding = false,
}: AnalysisActionCardProps) {
	const styles: Record<ActionVariant | "neutral", string> = {
		emerald: "border-emerald-200 bg-emerald-50/30 text-emerald-600",
		indigo: "border-slate-200 bg-slate-50/50 text-primary",
		amber: "border-amber-200 bg-amber-50/30 text-amber-600",
		neutral: "border-slate-200 bg-slate-50/50 text-slate-700",
	};

	return (
		<div
			className={`bg-white rounded-xl border shadow-sm overflow-hidden ${styles[variant].split(" ")[0]}`}
		>
			{/* Header */}
			<div
				className={`p-4 border-b flex items-center justify-between ${styles[variant]}`}
			>
				<div className="flex items-center gap-3">
					{icon}
					<h2 className="font-bold text-slate-900">{title}</h2>
				</div>
			</div>

			{/* Content */}
			<div className={noPadding ? "" : "p-6"}>
				<div
					className={`grid grid-cols-1 ${
						columns === 2 ? "md:grid-cols-2 gap-x-10 gap-y-6" : "gap-y-4"
					}`}
				>
					{children}
				</div>
			</div>

			{/* Footer */}
			{footer && (
				<div
					className={`px-5 py-3 border-t ${variant === "emerald" ? "bg-emerald-50/20 border-emerald-50" : "bg-indigo-50/30 border-indigo-50"}`}
				>
					{footer}
				</div>
			)}
		</div>
	);
}
