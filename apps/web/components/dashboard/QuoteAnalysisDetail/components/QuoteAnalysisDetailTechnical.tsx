import {
	MATERIAL_QUALITY_FR,
	PRICE_FEELING_FR,
	type QuoteAnalysis,
} from "@deviscope/shared";
import { Badge } from "@/components/ui/Badge";
import { List } from "@/components/ui/List";
import { Typography } from "@/components/ui/Typography";
import { AnalysisActionCard } from "../../AnalysisActionCard";

export interface QuoteAnalysisDetailTechnicalProps {
	technicalAnalysis: QuoteAnalysis.TechnicalAnalysis;
}

const getIndicatorStyle = (value: string) => {
	if (!value) return "secondary";

	const v = value.toUpperCase();

	if (["HAUTE", "COHERENT", "LUXE", "STANDARD", "CORRECTE"].includes(v)) {
		return "successGlass";
	}

	if (["ELEVE", "BASSE", "BAS"].includes(v)) {
		return "destructiveGlass";
	}

	return "secondary";
};

export function QuoteAnalysisDetailTechnical({
	technicalAnalysis,
}: QuoteAnalysisDetailTechnicalProps) {
	const {
		strengths = [],
		redFlags = [],
		missingItems = [],
		priceFeeling,
		materialQuality,
	} = technicalAnalysis;

	return (
		<AnalysisActionCard title="Analyse technique du devis">
			{(priceFeeling || materialQuality) && (
				<div className="flex gap-3 mb-6">
					{priceFeeling && (
						<div className="flex flex-col gap-1">
							<Typography variant="sm" color="muted">
								Estimation Prix
							</Typography>
							<Badge variant={getIndicatorStyle(priceFeeling)}>
								{PRICE_FEELING_FR[priceFeeling]}
							</Badge>
						</div>
					)}
					{materialQuality && (
						<div className="flex flex-col gap-1">
							<Typography variant="sm" color="muted">
								Gamme Matériaux
							</Typography>
							<Badge variant={getIndicatorStyle(materialQuality)}>
								{MATERIAL_QUALITY_FR[materialQuality]}
							</Badge>
						</div>
					)}
				</div>
			)}

			{technicalAnalysis.visualSummary && (
				<Typography variant="p" color="default" className="mb-4">
					{technicalAnalysis.visualSummary}
				</Typography>
			)}

			<div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-10">
				<div>
					<Typography bold className="mb-4">
						Points forts
					</Typography>
					{strengths.length > 0 ? (
						<List items={strengths} />
					) : (
						<Typography variant="sm" color="muted" italic>
							Aucun
						</Typography>
					)}
				</div>
				<div>
					<Typography bold className="mb-4">
						Points d'alerte
					</Typography>
					{redFlags.length > 0 ? (
						<List items={redFlags} />
					) : (
						<Typography variant="sm" color="muted" italic>
							Aucun
						</Typography>
					)}
				</div>
				<div>
					<Typography bold className="mb-4">
						À clarifier
					</Typography>
					{missingItems.length > 0 ? (
						<List items={missingItems} />
					) : (
						<Typography variant="sm" color="muted" italic>
							Aucun
						</Typography>
					)}
				</div>
			</div>
		</AnalysisActionCard>
	);
}
