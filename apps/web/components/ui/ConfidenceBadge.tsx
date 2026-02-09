"use client";

import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";

interface ConfidenceBadgeProps {
	confidence: number; // entre 0 et 1
	className?: string;
}

export function ConfidenceBadge({
	confidence,
	className,
}: ConfidenceBadgeProps) {
	// Logique de niveau
	const isHigh = confidence >= 0.8;
	const isMedium = confidence >= 0.5;

	const label = isHigh
		? "Haute Précision"
		: isMedium
			? "Indicatif"
			: "Exploratoire";

	// On choisit la couleur du point
	const dotColor = isHigh
		? "bg-emerald-400"
		: isMedium
			? "bg-amber-400"
			: "bg-red-400";

	return (
		<Badge
			variant="glass"
			size="xs"
			className={cn(
				"gap-1.5 py-1 px-2 bg-black/40 border-white/10 backdrop-blur-sm",
				className,
			)}
		>
			<div className={cn("h-1.5 w-1.5 rounded-full animate-pulse", dotColor)} />
			<span className="text-white">
				{label} ({(confidence * 100).toFixed(0)}%)
			</span>
		</Badge>
	);
}
