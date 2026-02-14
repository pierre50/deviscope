"use client";

import { cva, type VariantProps } from "class-variance-authority";
import type { ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils";
import {
	Card,
	CardContent,
	CardFooter,
	CardHeader,
	CardTitle,
} from "../ui/Card";
import { Typography } from "../ui/Typography";

const cardVariants = cva("transition-all", {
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
});

const headerVariants = cva("p-4 border-b flex items-center justify-between", {
	variants: {
		variant: {
			neutral: "bg-slate-50/50 text-slate-800",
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
	"flex items-center justify-center p-2 rounded-[var(--radius)] backdrop-blur-md border transition-all duration-300",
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
	icon?: ElementType;
	columns?: 1 | 2;
	children: ReactNode;
	footer?: ReactNode;
	noPadding?: boolean;
}

export function AnalysisActionCard({
	title,
	icon: Icon,
	variant = "neutral",
	children,
	footer,
	noPadding = false,
}: AnalysisActionCardProps) {
	return (
		<Card>
			<CardHeader>
				<CardTitle>{title}</CardTitle>
			</CardHeader>

			<CardContent className={noPadding ? "p-0" : ""}>{children}</CardContent>
			{footer && <CardFooter>{footer}</CardFooter>}
		</Card>
	);
}
