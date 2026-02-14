import { cva, type VariantProps } from "class-variance-authority";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const iconBoxVariants = cva(
	"flex-shrink-0 flex items-center justify-center rounded-[calc(var(--radius)-2px)] transition-colors",
	{
		variants: {
			variant: {
				primary: "bg-primary/10 text-primary",
				glass: "bg-slate-100 text-slate-800",
				error: "bg-red-50 text-red-600",
				warning: "bg-orange-50 text-orange-600",
				success: "bg-emerald-50 text-emerald-600",
				muted: "bg-slate-100 text-slate-400",
				dark: "bg-white/10 text-white border",
			},
			size: {
				sm: "h-6 w-6", // Pour les listes
				md: "h-8 w-8", // Standard
				lg: "h-10 w-10", // Large
				xl: "h-12 w-12", // <--- Pour ton cas actuel (48px)
			},
		},
		defaultVariants: {
			variant: "glass",
			size: "md",
		},
	},
);

interface IconBoxProps extends VariantProps<typeof iconBoxVariants> {
	icon: LucideIcon;
	className?: string;
	iconClassName?: string;
}

export function IconBox({
	icon: Icon,
	variant,
	size,
	className,
	iconClassName,
}: IconBoxProps) {
	const iconSizes = {
		sm: "h-3.5 w-3.5",
		md: "h-4 w-4",
		lg: "h-5 w-5",
		xl: "h-6 w-6", // <--- Match le w-6 h-6 de ton HTML
	};

	return (
		<div className={cn(iconBoxVariants({ variant, size }), className)}>
			<Icon className={cn(iconSizes[size || "md"], iconClassName)} />
		</div>
	);
}
