"use client";

import { CircularGauge } from "components/ui/CircularGauge";
import type { ReactNode } from "react";
import { Card, CardContent } from "../ui/Card";
import { Typography } from "../ui/Typography";

interface AnalysisHeaderCardProps {
	title: string;
	subtitle?: string;
	analyzeDate?: string;
	highlight?: ReactNode;
	score?: number;
	scoreLabel?: string;
	scoreBottomDetail?: ReactNode;
	badges?: ReactNode;
	variant?: "primary";
}

export function AnalysisHeaderCard({
	title,
	subtitle,
	analyzeDate,
	score,
	scoreLabel = "Score Global",
	scoreBottomDetail,
	highlight,
	badges,
}: AnalysisHeaderCardProps) {
	const formattedDate = analyzeDate
		? new Date(analyzeDate).toLocaleDateString("fr-FR", {
				day: "2-digit",
				month: "long",
				year: "numeric",
			})
		: null;

	return (
		<Card variant="dark" className="border-0 rounded-none">
			<CardContent>
				<div className="flex flex-row items-center justify-between gap-6 relative z-10">
					<div className="flex-1">
						{highlight && <div className="mb-2">{highlight}</div>}

						<Typography variant="h2" color="white" className="mb-1">
							{title}
						</Typography>

						{subtitle && (
							<Typography variant="p" color="mutedDark" className="mb-1 block">
								{subtitle}
							</Typography>
						)}

						{formattedDate && (
							<Typography variant="xs" color="mutedDark">
								Analysé le {formattedDate}
							</Typography>
						)}

						{badges && (
							<div className="flex flex-wrap gap-3 mt-6">{badges}</div>
						)}
					</div>

					{score && (
						<div className="flex flex-col items-center gap-2 shrink-0">
							<CircularGauge score={score} size="lg" dark />
							<div className="text-center">
								<Typography variant="sm" color="mutedDark" className="block">
									{scoreLabel}
								</Typography>
								{scoreBottomDetail && (
									<div className="mt-1">{scoreBottomDetail}</div>
								)}
							</div>
						</div>
					)}
				</div>
			</CardContent>
		</Card>
	);
}
