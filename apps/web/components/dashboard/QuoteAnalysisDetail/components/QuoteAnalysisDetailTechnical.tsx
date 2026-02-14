"use client";

import { CheckCircle2, HelpCircle, ShieldAlert } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { List } from "@/components/ui/List";
import { Typography } from "@/components/ui/Typography";
import { AnalysisActionCard } from "../../AnalysisActionCard";
import type { TechnicalAnalysis } from "../QuoteAnalysisDetail.types";

export interface QuoteAnalysisDetailTechnicalProps {
	technicalAnalysis: TechnicalAnalysis;
}

export function QuoteAnalysisDetailTechnical({
	technicalAnalysis,
}: QuoteAnalysisDetailTechnicalProps) {
	const {
		strengths = [],
		redFlags = [],
		missingItems = [],
	} = technicalAnalysis;

	return (
		<AnalysisActionCard title="Analyse technique du devis">
			<div className="space-y-10">
				{technicalAnalysis.visualSummary && (
					<Typography variant="p" italic color="default">
						"{technicalAnalysis.visualSummary}"
					</Typography>
				)}

				<div className="grid grid-cols-3 gap-10">
					{strengths.length > 0 && (
						<div>
							<Typography bold className="mb-4">
								Points forts
							</Typography>
							<List items={strengths} />
						</div>
					)}

					{redFlags.length > 0 && (
						<div>
							<Typography bold className="mb-4">
								Points d'alerte
							</Typography>
							<List items={redFlags} />
						</div>
					)}

					{missingItems.length > 0 && (
						<div>
							<Typography bold className="mb-4">
								À clarifier
							</Typography>
							<List items={missingItems} />
						</div>
					)}
				</div>
			</div>
		</AnalysisActionCard>
	);
}
