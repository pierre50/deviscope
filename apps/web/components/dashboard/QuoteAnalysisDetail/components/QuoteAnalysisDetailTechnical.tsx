"use client";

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
			{technicalAnalysis.visualSummary && (
				<Typography variant="p" color="default" className="mb-4">
					{technicalAnalysis.visualSummary}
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
		</AnalysisActionCard>
	);
}
