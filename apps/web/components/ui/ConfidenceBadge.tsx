"use client";

import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";

interface ConfidenceBadgeProps {
	confidence: number;
	className?: string;
}

export function ConfidenceBadge({
	confidence,
	className,
}: ConfidenceBadgeProps) {
	const isHigh = confidence >= 80;
	const isMedium = confidence >= 50;

	const label = isHigh
		? "Haute Précision"
		: isMedium
			? "Indicatif"
			: "Exploratoire";

	const dotColor = isHigh
		? "bg-success"
		: isMedium
			? "bg-amber-400"
			: "bg-destructive";

	return (
		<Badge
			variant="glass"
			className={cn(
				"gap-1.5 bg-black/40 border-white/10 backdrop-blur-sm",
				className,
			)}
		>
			<div className={cn("h-1.5 w-1.5 rounded-full animate-pulse", dotColor)} />
			<span className="text-white">
				{label} ({confidence}%)
			</span>
		</Badge>
	);
}
