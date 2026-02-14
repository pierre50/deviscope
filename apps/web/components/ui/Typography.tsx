import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import React from "react";
import { cn } from "@/lib/utils";

const typoVariants = cva("", {
	variants: {
		variant: {
			// Headings
			h1: "text-3xl font-bold",
			h2: "text-2xl font-semibold",
			h3: "text-lg font-semibold",

			// Body
			p: "font-normal",
			xs: "text-xs font-normal",
		},
		color: {
			default: "text-slate-800",
			muted: "text-slate-400",
			primary: "text-primary",
			success: "text-emerald-600",
			error: "text-red-500",
			warning: "text-amber-500",
			white: "text-white",
			slate: "text-slate-400",
			"slate-light": "text-slate-400",
		},
		italic: {
			true: "italic",
		},
		bold: {
			true: "font-medium",
		},
		truncate: {
			true: "truncate",
		},
	},
	defaultVariants: {
		variant: "p",
		color: "default",
	},
});

interface TypographyProps
	extends Omit<React.HTMLAttributes<HTMLElement>, "color">,
		VariantProps<typeof typoVariants> {
	asChild?: boolean;
}

const variantMapping = {
	h1: "h1",
	h2: "h2",
	h3: "h3",
	h4: "h4",
	p: "p",
	sm: "p",
	label: "label",
	xs: "span",
} as const;

export const Typography = React.forwardRef<HTMLElement, TypographyProps>(
	(
		{
			className,
			variant = "p",
			color = "default",
			italic,
			bold,
			truncate,
			asChild = false,
			...props
		},
		ref,
	) => {
		const Tag = asChild
			? Slot
			: variantMapping[variant as keyof typeof variantMapping] || "span";

		return (
			<Tag
				className={cn(
					typoVariants({ variant, color, italic, bold, truncate }),
					className,
				)}
				ref={ref as any}
				{...props}
			/>
		);
	},
);

Typography.displayName = "Typography";
