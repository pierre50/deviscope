import { cva, type VariantProps } from "class-variance-authority";
import type * as React from "react";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
	"inline-flex items-center transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
	{
		variants: {
			variant: {
				// Solid - Couleurs franches
				default:
					"border-transparent bg-primary text-primary-foreground shadow-sm",
				secondary: "border-transparent bg-slate-100 text-slate-900",
				destructive: "border-transparent bg-red-500 text-white",
				success: "border-transparent bg-emerald-500 text-white",
				outline: "border-slate-200 text-slate-600 bg-transparent",

				// Glass - Couleurs douces / Expertise
				primaryGlass:
					"bg-primary/10 border-primary/20 text-primary font-bold uppercase",
				successGlass:
					"bg-emerald-500/10 border-emerald-500/20 text-emerald-600 font-bold uppercase",
				warningGlass:
					"bg-amber-500/10 border-amber-500/20 text-amber-700 font-bold uppercase",
				destructiveGlass:
					"bg-red-500/10 border-red-500/20 text-red-600 font-bold uppercase",
				glass: "bg-white/10 border-white/20 text-slate-300 backdrop-blur-md",
			},
			shape: {
				default: "rounded-[var(--radius)]", // Aligné sur tes boutons
				pill: "rounded-full",
				square: "rounded-none",
			},
			size: {
				default: "px-2.5 py-0.5 text-xs font-semibold",
				xs: "text-[9px] px-1.5 py-0.5 font-black tracking-tighter",
			},
			fullWidth: {
				true: "w-full justify-center",
				false: "w-fit",
			},
		},
		defaultVariants: {
			variant: "default",
			size: "default",
			shape: "default",
			fullWidth: false,
		},
	},
);

export interface BadgeProps
	extends React.HTMLAttributes<HTMLDivElement>,
		VariantProps<typeof badgeVariants> {}

function Badge({
	className,
	variant,
	shape,
	size,
	fullWidth,
	...props
}: BadgeProps) {
	return (
		<div
			className={cn(
				badgeVariants({ variant, size, shape, fullWidth }),
				className,
			)}
			{...props}
		/>
	);
}

export { Badge, badgeVariants };
