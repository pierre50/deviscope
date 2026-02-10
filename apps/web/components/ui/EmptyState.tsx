"use client";

import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
	title: string;
	description: string;
	icon?: LucideIcon;
	className?: string;
}

export function EmptyState({
	title,
	description,
	icon: Icon,
	className,
}: EmptyStateProps) {
	return (
		<div
			className={cn(
				"flex flex-col items-center justify-center py-12 px-6 text-center",
				"bg-slate-50/50 rounded-[var(--radius)] border-2 border-dashed border-slate-200",
				className,
			)}
		>
			{Icon && (
				<div className="bg-white p-4 rounded-full shadow-sm mb-4 ring-4 ring-slate-50">
					<Icon className="h-8 w-8 text-slate-300" />
				</div>
			)}
			<h4 className="text-sm font-bold text-slate-800 mb-1">{title}</h4>
			<p className="text-[11px] text-slate-500 max-w-[200px] leading-relaxed">
				{description}
			</p>
		</div>
	);
}
