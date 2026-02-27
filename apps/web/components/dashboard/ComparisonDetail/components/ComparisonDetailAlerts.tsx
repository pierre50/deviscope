"use client";

import type { ComparisonAnalysis } from "@deviscope/shared";
import { AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Callout } from "@/components/ui/Callout";
import { Typography } from "@/components/ui/Typography";
import { AnalysisActionCard } from "../../AnalysisActionCard";

interface ComparisonDetailAlertsProps {
	alertesCritiques: ComparisonAnalysis.CriticalAlert[];
}

export function ComparisonDetailAlerts({
	alertesCritiques,
}: ComparisonDetailAlertsProps) {
	if (!alertesCritiques.length) return null;

	return (
		<AnalysisActionCard
			title={`Points de vigilance critiques (${alertesCritiques.length})`}
		>
			<div className="space-y-4">
				{alertesCritiques.map((alerte, i: number) => (
					<div key={i} className="group relative flex items-start gap-5">
						{/* Icon */}
						<div className="mt-1 shrink-0">
							<div className="h-8 w-8 rounded-full bg-red-100 flex items-center justify-center">
								<AlertCircle className="h-5 w-5 text-destructive" />
							</div>
						</div>

						{/* Content */}
						<div className="flex-1 min-w-0">
							{/* Header */}
							<div className="flex items-center justify-between gap-3 mb-2">
								<Typography variant="xs" bold color="error">
									{alerte.devisConcerne}
								</Typography>
								<Badge
									variant={
										alerte.gravite === "haute" ? "destructiveGlass" : "outline"
									}
								>
									{alerte.gravite === "haute" ? "CRITIQUE" : "MODÉRÉ"}
								</Badge>
							</div>

							{/* Description */}
							<Typography variant="p" bold>
								{alerte.description}
								{alerte.montantImpacte && (
									<span className="ml-2 inline text-destructive font-mono text-[13px]">
										[{alerte.montantImpacte}]
									</span>
								)}
							</Typography>

							{/* Recommandation */}
							{alerte.recommandation && (
								<Callout variant="muted" className="mt-3">
									<Typography variant="xs" color="muted">
										<span className="font-bold text-foreground block mb-1">
											Conseil expert :
										</span>
										{alerte.recommandation}
									</Typography>
								</Callout>
							)}
						</div>
					</div>
				))}
			</div>
		</AnalysisActionCard>
	);
}
