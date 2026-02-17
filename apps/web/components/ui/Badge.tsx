import { cva, type VariantProps } from "class-variance-authority";
import type * as React from "react";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
	"inline-flex items-center transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 text-medium",
	{
		variants: {
			variant: {
				// Solid - Couleurs franches
				primary:
					"border-transparent bg-primary text-primary-foreground shadow-sm",
				secondary: "border-transparent bg-muted/50 text-muted-foreground",
				destructive: "border-transparent bg-destructive text-white",
				success: "border-transparent bg-success text-white",
				outline: "border-slate-200 text-foreground bg-transparent",

				// Glass - Couleurs douces / Expertise
				primaryGlass: "bg-primary/10 border-primary/20 text-primary",
				successGlass: "bg-success/10 border-emerald-500/20 text-success",
				warningGlass: "bg-amber-500/10 border-amber-500/20 text-amber-700",
				destructiveGlass:
					"bg-destructive/10 border-red-500/20 text-destructive",
				glass:
					"bg-white/10 border-white/20 text-muted-foreground backdrop-blur-md",
			},
			shape: {
				default: "rounded-[var(--radius)]",
				pill: "rounded-full",
				square: "rounded-none",
			},
			size: {
				default: "px-2.5 py-0.5 text-xs font-normal",
				xs: "text-xs font-normal px-1.5 py-0.5",
				lg: "px-3 py-1 tex-sm font-normal",
			},
			fullWidth: {
				true: "w-full justify-center",
				false: "w-fit",
			},
		},
		defaultVariants: {
			variant: "secondary",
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
