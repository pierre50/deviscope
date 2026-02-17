import type * as React from "react";
import { cn } from "@/lib/utils";

interface AnalysisPreviewCardProps {
	children: React.ReactNode;
	className?: string;
	ctaText?: string;
}

export function AnalysisPreviewCard({
	children,
	className,
}: AnalysisPreviewCardProps) {
	return (
		<div className={cn("relative group w-full", className)}>
			<div className="max-h-[380px] overflow-hidden transition-all duration-300">
				<div className="opacity-90 group-hover:opacity-100 transition-opacity duration-500">
					{children}
				</div>
			</div>

			<div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-white via-white/80 to-transparent flex items-end justify-center pb-8 pointer-events-none"></div>
		</div>
	);
}
