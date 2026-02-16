import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";
import { cn } from "@/lib/utils";
import { Typography } from "./Typography";

const cardVariants = cva(
	"ds-card rounded-[var(--radius)] border shadow-sm transition-all duration-200 overflow-hidden",
	{
		variants: {
			variant: {
				default: "bg-card text-card-foreground border-slate-200",
				muted: "bg-slate-50 border-slate-100 shadow-none",
				ghost: "bg-transparent border-none shadow-none",
				primary: "bg-white border-slate-200 shadow-md md:-translate-y-2",
				dark: "bg-secondary text-white border-slate-800 shadow-xl",
				dashed:
					"bg-slate-50/50 border-2 border-dashed border-slate-200 shadow-none",
				error: "bg-destructive/10 border-destructive/20 shadow-none text-red-900",
				warning: "bg-orange-50 border-orange-100 shadow-none text-orange-900",
				success:
					"bg-success/10 border-success/20 shadow-none text-emerald-900",
			},
		},
		defaultVariants: {
			variant: "default",
		},
	},
);

interface CardTypographyProps
	extends Omit<React.HTMLAttributes<HTMLDivElement>, "color"> {
	asChild?: boolean;
}

interface CardProps
	extends React.HTMLAttributes<HTMLDivElement>,
		VariantProps<typeof cardVariants> {}

const Card = React.forwardRef<HTMLDivElement, CardProps>(
	({ className, variant, ...props }, ref) => (
		<div
			ref={ref}
			className={cn(cardVariants({ variant, className }))}
			{...props}
		/>
	),
);
Card.displayName = "Card";

const CardHeader = React.forwardRef<
	HTMLDivElement,
	React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
	<div
		ref={ref}
		className={cn("flex flex-col space-y-1.5 p-6", className)}
		{...props}
	/>
));
CardHeader.displayName = "CardHeader";

const CardTitle = React.forwardRef<HTMLDivElement, CardTypographyProps>(
	({ className, asChild, ...props }, ref) => {
		return (
			<Typography
				ref={ref}
				variant="h3"
				asChild={asChild}
				className={cn(className)}
				{...props}
			/>
		);
	},
);
CardTitle.displayName = "CardTitle";

const CardDescription = React.forwardRef<HTMLDivElement, CardTypographyProps>(
	({ className, asChild, ...props }, ref) => {
		return (
			<Typography
				ref={ref as any}
				variant="p"
				asChild={asChild}
				className={cn(className)}
				{...props}
			/>
		);
	},
);
CardDescription.displayName = "CardDescription";

const CardContent = React.forwardRef<
	HTMLDivElement,
	React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
	<div ref={ref} className={cn("p-6 pt-0 first:pt-6", className)} {...props} />
));
CardContent.displayName = "CardContent";

const CardFooter = React.forwardRef<
	HTMLDivElement,
	React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
	<div
		ref={ref}
		className={cn("flex items-center p-6 pt-0", className)}
		{...props}
	/>
));
CardFooter.displayName = "CardFooter";

export {
	Card,
	CardHeader,
	CardFooter,
	CardTitle,
	CardDescription,
	CardContent,
};
