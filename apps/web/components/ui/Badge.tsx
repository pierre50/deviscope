import { cva, type VariantProps } from "class-variance-authority";
import type * as React from "react";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
	"inline-flex items-center transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
	{
		variants: {
			variant: {
				// Style standard Shadcn (rempli)
				default:
					"rounded-full border-transparent bg-primary text-primary-foreground hover:bg-primary/80",
				secondary:
					"rounded-full border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80",
				destructive:
					"rounded-full border-transparent bg-red-600 text-white hover:bg-red-700 uppercase",
				outline: "rounded-full text-foreground border-slate-200",

				// Ton style "Expertise" (Glassmorphism)
				glass:
					"rounded-lg bg-white/10 border-white/10 text-slate-300 backdrop-blur-md border",
				primaryGlass:
					"rounded-lg bg-primary/20 border-primary/30 text-primary border font-black tracking-wider uppercase",
				warningGlass:
					"rounded-lg bg-amber-500/10 border-amber-500/20 text-amber-600 border font-black tracking-wider uppercase",
				successGlass:
					"rounded-lg bg-emerald-500/20 border-emerald-500/30 text-emerald-400 border font-black tracking-wider uppercase",
				destructiveGlass:
					"rounded-lg bg-red-500/10 border-red-500/20 text-red-600 border font-black tracking-tighter uppercase",
			},
			size: {
				default: "px-2.5 py-0.5 text-xs font-semibold",
				xs: "text-[9px] px-1.5 py-0.5 font-black tracking-tighter", // Pour ton badge "Anomalie"
			},
		},
		defaultVariants: {
			variant: "default",
			size: "default",
		},
	},
);

export interface BadgeProps
	extends React.HTMLAttributes<HTMLDivElement>,
		VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
	return (
		<div className={cn(badgeVariants({ variant }), className)} {...props} />
	);
}

export { Badge, badgeVariants };
