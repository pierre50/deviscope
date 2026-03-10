"use client";

import { PRICE_FEELING_FR, type QuoteAnalysis } from "@deviscope/shared";
import { StatusBadge } from "components/ui/StatusBadge";
import { Badge } from "@/components/ui/Badge";
import { AnalysisHeaderCard } from "../../AnalysisHeaderCard";

export interface QuoteAnalysisDetailHeaderProps {
	legalAudit: QuoteAnalysis.LegalAudit;
	rawExtraction: QuoteAnalysis.RawExtraction;
	technicalAnalysis: QuoteAnalysis.TechnicalAnalysis;
	globalScore: number;
	createdAt: string;
}

export function QuoteAnalysisDetailHeader({
	legalAudit,
	rawExtraction,
	technicalAnalysis,
	globalScore,
	createdAt,
}: QuoteAnalysisDetailHeaderProps) {
	const { expirationDate } = rawExtraction;

	const isExpired = expirationDate
		? new Date(expirationDate) < new Date()
		: false;

	const isExpiringSoon =
		!isExpired &&
		expirationDate &&
		new Date(expirationDate).getTime() - Date.now() < 7 * 24 * 60 * 60 * 1000;

	const expirationLabel = isExpired
		? `Expiré le ${new Date(expirationDate!).toLocaleDateString("fr-FR")}`
		: isExpiringSoon
			? `Expire le ${new Date(expirationDate!).toLocaleDateString("fr-FR")}`
			: null;

	return (
		<AnalysisHeaderCard
			title="Analyse de devis"
			subtitle={legalAudit.companyName || rawExtraction.entreprise}
			score={globalScore}
			analyzeDate={createdAt}
			badges={
				<>
					<StatusBadge status={legalAudit.siretValid} label="SIRET" />
					{legalAudit.isRge && (
						<StatusBadge status={true} label="Certifié RGE" />
					)}
					<StatusBadge status={legalAudit.insuranceMention} label="Assurance" />
					<Badge variant="glass">
						Prix {PRICE_FEELING_FR[technicalAnalysis.priceFeeling]}
					</Badge>
					{expirationLabel && (
						<Badge variant={isExpired ? "destructiveGlass" : "glass"}>
							{expirationLabel}
						</Badge>
					)}
				</>
			}
		/>
	);
}
