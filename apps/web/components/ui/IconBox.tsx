import { cva, type VariantProps } from "class-variance-authority";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const iconBoxVariants = cva(
	"flex-shrink-0 flex items-center justify-center rounded-[calc(var(--radius)-2px)] transition-colors",
	{
		variants: {
			variant: {
				primary: "bg-primary/10 text-primary",
				glass: "bg-muted/50 text-muted-foreground",
				error: "bg-destructive/10 text-destructive",
				warning: "bg-orange-50 text-orange-600",
				success: "bg-success/10 text-success",
				muted: "bg-muted/50 text-muted-foreground",
				dark: "bg-white/10 text-white border",
			},
			size: {
				sm: "h-6 w-6",
				md: "h-8 w-8",
				lg: "h-10 w-10",
				xl: "h-12 w-12",
			},
		},
		defaultVariants: {
			variant: "glass",
			size: "md",
		},
	},
);

interface IconBoxProps extends VariantProps<typeof iconBoxVariants> {
	icon?: LucideIcon;
	rank?: number;
	className?: string;
	iconClassName?: string;
}

export function IconBox({
	icon: Icon,
	variant,
	rank,
	size = "md",
	className,
	iconClassName,
}: IconBoxProps) {
	const iconSizes = {
		sm: "h-3.5 w-3.5",
		md: "h-4 w-4",
		lg: "h-5 w-5",
		xl: "h-6 w-6",
	};

	const textSizes = {
		sm: "text-[10px]",
		md: "text-[13px]",
		lg: "text-[16px]",
		xl: "text-[20px]",
	};

	return (
		<div className={cn(iconBoxVariants({ variant, size }), className)}>
			{Icon ? (
				<Icon className={cn(iconSizes[size || "md"], iconClassName)} />
			) : (
				<span
					className={cn(
						"font-bold leading-none tracking-tighter",
						textSizes[size || "md"],
					)}
				>
					{rank}
				</span>
			)}
		</div>
	);
}
