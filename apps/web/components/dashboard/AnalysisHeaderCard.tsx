"use client";

import { CircularGauge } from "components/ui/CircularGauge";
import type { ReactNode } from "react";
import { Card, CardContent } from "../ui/Card";
import { Typography } from "../ui/Typography";

interface AnalysisHeaderCardProps {
	title: string;
	subtitle?: string;
	score: number;
	scoreLabel?: string;
	description?: string;
	scoreBottomDetail?: ReactNode;
	badges?: ReactNode;
	variant?: "primary";
}

export function AnalysisHeaderCard({
	title,
	subtitle,
	score,
	description,
	scoreLabel = "Score Global",
	scoreBottomDetail,
	badges,
}: AnalysisHeaderCardProps) {
	return (
		<Card variant="dark">
			<CardContent>
				<div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
					<div className="flex-1">
						<Typography variant="h2" color="white" className="mb-1">
							{title}
						</Typography>

						{subtitle && (
							<Typography
								variant="p"
								color="slate-light"
								className="mb-6 block"
							>
								{subtitle}
							</Typography>
						)}

						{description && (
							<div className="mb-8 py-2 border-l-2 border-primary/30 pl-5">
								<Typography variant="p" color="slate" italic>
									{description}
								</Typography>
							</div>
						)}

						<div className="flex flex-wrap gap-3">{badges}</div>
					</div>

					<div className="flex flex-col items-center gap-2 shrink-0">
						<CircularGauge score={score} size="lg" />
						<div className="text-center">
							<Typography variant="xs" color="slate-light" className="block">
								{scoreLabel}
							</Typography>
							{scoreBottomDetail && (
								<div className="mt-1">{scoreBottomDetail}</div>
							)}
						</div>
					</div>
				</div>
			</CardContent>
		</Card>
	);
}
