"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { ArrowRight, type LucideIcon } from "lucide-react";
import * as React from "react";
import { cn } from "@/lib/utils";
import { IconBox } from "./IconBox";
import { Typography } from "./Typography";

const calloutVariants = cva(
	"ds-callout relative group w-full rounded-[var(--radius)] border flex gap-4 items-start backdrop-blur-sm transition-all",
	{
		variants: {
			variant: {
				glass: "bg-white backdrop-blur-md border-white/40 shadow-sm",
				muted: "bg-slate-50 border-slate-100 text-foreground",
				"dark-glass":
					"bg-white/10 backdrop-blur-md border-white/10 text-white shadow-2xl",
				minimal: "bg-transparent border-transparent shadow-none p-0",
			},
			size: {
				default: "p-3",
				lg: "p-5",
			},
			isClickable: {
				true: "cursor-pointer hover:bg-white/100 hover:border-slate-300 active:scale-[0.99] active:shadow-none",
				false: "",
			},
		},
		defaultVariants: {
			variant: "glass",
			size: "default",
			isClickable: false,
		},
		compoundVariants: [
			{
				variant: "minimal", // ✅ Force p-0 uniquement pour minimal
				className: "p-0",
			},
		],
	},
);

interface CalloutProps
	extends React.HTMLAttributes<HTMLDivElement>,
		VariantProps<typeof calloutVariants> {
	icon?: LucideIcon;
	iconVariant?: "primary" | "error" | "success" | "warning" | "muted";
	actionText?: string; // Nouvelle prop pour le texte avant la flèche
}

export const Callout = React.forwardRef<HTMLDivElement, CalloutProps>(
	(
		{
			className,
			variant = "glass",
			size = "default",
			iconVariant = "muted",
			isClickable,
			icon: Icon,
			actionText,
			children,
			...props
		},
		ref,
	) => {
		// On adapte la taille de l'IconBox selon la size du Callout
		const iconBoxSize = size === "lg" ? "xl" : "md";

		return (
			<div
				ref={ref}
				className={cn(
					calloutVariants({ variant, size, isClickable }),
					className,
				)}
				{...props}
			>
				{Icon && (
					<IconBox
						icon={Icon}
						variant={iconVariant}
						size={iconBoxSize as any}
						className="flex-shrink-0"
					/>
				)}

				<div className="flex-1 flex flex-col gap-2 min-w-0">{children}</div>

				{isClickable && (
					<div className="flex-shrink-0 self-center flex items-center gap-2 pl-2">
						{actionText && (
							<Typography
								variant="xs"
								color={variant === "dark-glass" ? "white" : "muted"}
							>
								{actionText}
							</Typography>
						)}
						<ArrowRight
							size={16}
							className={cn(
								variant === "dark-glass"
									? "text-white/70"
									: "text-muted-foreground",
							)}
						/>
					</div>
				)}
			</div>
		);
	},
);
Callout.displayName = "Callout";
