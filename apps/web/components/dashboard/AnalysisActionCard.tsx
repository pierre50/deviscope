"use client";

import { cva, type VariantProps } from "class-variance-authority";
import type { ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils";

const cardVariants = cva(
	"bg-white rounded-[var(--radius)] border shadow-sm overflow-hidden transition-all",
	{
		variants: {
			variant: {
				neutral: "border-slate-200",
				indigo: "border-primary/20",
				emerald: "border-emerald-200",
				amber: "border-amber-200",
			},
		},
		defaultVariants: {
			variant: "neutral",
		},
	},
);

const headerVariants = cva("p-4 border-b flex items-center justify-between", {
	variants: {
		variant: {
			neutral: "bg-slate-50/50 text-slate-700",
			indigo: "bg-primary/[0.03] text-primary",
			emerald: "bg-emerald-50/30 text-emerald-600",
			amber: "bg-amber-50/30 text-amber-600",
		},
	},
	defaultVariants: {
		variant: "neutral",
	},
});

const iconWrapperVariants = cva(
	"flex items-center justify-center p-2 rounded-lg backdrop-blur-md border transition-all duration-300",
	{
		variants: {
			variant: {
				neutral: "bg-white border-slate-200 text-slate-400",
				indigo:
					"bg-primary/10 border-primary/20 text-primary shadow-[0_0_15px_rgba(37,99,235,0.15)]",
				emerald:
					"bg-emerald-500/10 border-emerald-500/20 text-emerald-600 shadow-[0_0_15px_rgba(16,185,129,0.15)]",
				amber:
					"bg-amber-500/10 border-amber-500/20 text-amber-600 shadow-[0_0_15px_rgba(245,158,11,0.15)]",
			},
		},
		defaultVariants: {
			variant: "neutral",
		},
	},
);

interface AnalysisActionCardProps extends VariantProps<typeof cardVariants> {
	title: string;
	icon?: ElementType; // On passe la réf de l'icône, pas du JSX
	columns?: 1 | 2;
	children: ReactNode;
	footer?: ReactNode;
	noPadding?: boolean;
}

export function AnalysisActionCard({
	title,
	icon: Icon,
	variant = "neutral",
	columns = 1,
	children,
	footer,
	noPadding = false,
}: AnalysisActionCardProps) {
	return (
		<div className={cn(cardVariants({ variant }))}>
			{/* Header Lucid-Dream */}
			<div className={cn(headerVariants({ variant }))}>
				<div className="flex items-center gap-3">
					{Icon && (
						<div className={cn(iconWrapperVariants({ variant }))}>
							<Icon className="h-5 w-5" />
						</div>
					)}
					<h2 className="font-bold text-slate-900 tracking-tight">{title}</h2>
				</div>
			</div>

			{/* Content Area */}
			<div className={cn(noPadding ? "" : "p-6")}>
				<div
					className={cn(
						"grid grid-cols-1",
						columns === 2 ? "md:grid-cols-2 gap-x-10 gap-y-6" : "gap-y-4",
					)}
				>
					{children}
				</div>
			</div>

			{/* Footer intelligent */}
			{footer && (
				<div
					className={cn(
						"px-5 py-3 border-t text-sm transition-colors",
						variant === "emerald"
							? "bg-emerald-50/20 border-emerald-50 text-emerald-700"
							: "bg-slate-50/50 border-slate-50 text-slate-600",
					)}
				>
					{footer}
				</div>
			)}
		</div>
	);
}
