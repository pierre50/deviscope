"use client";

import { safe } from "@deviscope/shared";
import { AlertTriangle, ShieldCheck } from "lucide-react";

import { EmptyState } from "@/components/ui/EmptyState";
import { PrintLayout } from "@/components/ui/PrintLayout";
import { AnalysisActionCard } from "../AnalysisActionCard";
import { QuoteAnalysisDetailAmount } from "./components/QuoteAnalysisDetailAmount";
import { QuoteAnalysisDetailCompany } from "./components/QuoteAnalysisDetailCompany";
import { QuoteAnalysisDetailControls } from "./components/QuoteAnalysisDetailControls";
import { QuoteAnalysisDetailDocuments } from "./components/QuoteAnalysisDetailDocuments";
import { QuoteAnalysisDetailHeader } from "./components/QuoteAnalysisDetailHeader";
import { QuoteAnalysisDetailHealth } from "./components/QuoteAnalysisDetailHealth";
import { QuoteAnalysisDetailPostes } from "./components/QuoteAnalysisDetailPostes";
import { QuoteAnalysisDetailTechnical } from "./components/QuoteAnalysisDetailTechnical";
import { QuoteAnalysisDetailVerdict } from "./components/QuoteAnalysisDetailVerdict";
import type { QuoteAnalysisProps } from "./QuoteAnalysisDetail.types";

export function QuoteAnalysisDetail({ analysis }: QuoteAnalysisProps) {
	const data = analysis?.data || {};

	const rawExtraction = data.rawExtraction ?? {};
	const legalAudit = data.legalAudit ?? {};
	const technicalAnalysis = data.technicalAnalysis ?? {};
	const verdict = data.verdict ?? {};
	const categoryControls = data.categoryControls;

	const globalScore = safe(verdict.globalScore, 0);

	const scoreColor =
		globalScore >= 80 ? "success" : globalScore >= 60 ? "default" : "error";

	if (!data) {
		return (
			<EmptyState
				icon={AlertTriangle}
				title="Aucune donnée d'analyse disponible"
				description="Le devis n'a pas pu être interprété."
			/>
		);
	}

	return (
		<div className="max-w-6xl mx-auto space-y-6">
			<PrintLayout headerRight="Rapport Deviscope" className="space-y-6">
				<QuoteAnalysisDetailHeader
					legalAudit={legalAudit}
					rawExtraction={rawExtraction}
					technicalAnalysis={technicalAnalysis}
					globalScore={globalScore}
				/>

				<QuoteAnalysisDetailVerdict scoreColor={scoreColor} verdict={verdict} />

				<AnalysisActionCard
					title="Audit de conformité & Garanties"
					icon={ShieldCheck}
				>
					<div className="flex flex-col gap-5">
						<QuoteAnalysisDetailHealth legalAudit={legalAudit} />

						<QuoteAnalysisDetailControls
							categoryControls={categoryControls}
							legalAudit={legalAudit}
						/>
					</div>
				</AnalysisActionCard>

				<QuoteAnalysisDetailTechnical technicalAnalysis={technicalAnalysis} />

				<QuoteAnalysisDetailCompany
					rawExtraction={rawExtraction}
					legalAudit={legalAudit}
				/>

				<QuoteAnalysisDetailAmount rawExtraction={rawExtraction} />

				<QuoteAnalysisDetailPostes rawExtraction={rawExtraction} />

				{analysis?.groupId && (
					<QuoteAnalysisDetailDocuments groupId={analysis.groupId} />
				)}
			</PrintLayout>
		</div>
	);
}
