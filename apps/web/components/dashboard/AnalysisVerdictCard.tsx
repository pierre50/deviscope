"use client";

import { type LucideIcon, Sparkles } from "lucide-react";
import type { ReactNode } from "react";
import { Card } from "../ui/Card";
import { IconBox } from "../ui/IconBox";
import { Typography } from "../ui/Typography";

export type VerdictVariant = "success" | "default" | "error";

interface AnalysisVerdictCardProps {
	title: string;
	subtitle: string;
	content: string | ReactNode;
	variant?: VerdictVariant;
	icon?: LucideIcon;
}

export function AnalysisVerdictCard({
	title,
	subtitle,
	content,
	variant = "default",
	icon: Icon = Sparkles,
}: AnalysisVerdictCardProps) {
	const colorMapping: Record<VerdictVariant, any> = {
		success: "success",
		default: "muted",
		error: "error",
	};

	const iconMapping: Record<VerdictVariant, any> = {
		success: "success",
		default: "muted",
		error: "error",
	};

	return (
		<Card className="p-6 relative overflow-hidden group">
			<div className="flex flex-col sm:flex-row items-start gap-5 relative z-10">
				<IconBox icon={Icon} size="xl" variant={iconMapping[variant]} />
				<div className="flex-1">
					<Typography variant="h3">{title}</Typography>

					<Typography
						variant="sm"
						color={colorMapping[variant]}
						className="mt-1 mb-3 block"
					>
						{subtitle}
					</Typography>

					{typeof content === "string" ? (
						<Typography variant="p">{content}</Typography>
					) : (
						content
					)}
				</div>
			</div>
		</Card>
	);
}
