import {
	type ProjectAnalysis,
	type QuoteAnalysis,
	safe,
} from "@deviscope/shared";
import { AlertTriangle } from "lucide-react";

import { EmptyState } from "@/components/ui/EmptyState";
import { PrintLayout } from "@/components/ui/PrintLayout";
import { AnalysisDocuments } from "../AnalysisDocuments";
import { AnalysisFeedback } from "../AnalysisFeedback";
import { QuoteAnalysisDetailAmount } from "./components/QuoteAnalysisDetailAmount";
import { QuoteAnalysisDetailCompany } from "./components/QuoteAnalysisDetailCompany";
import { QuoteAnalysisDetailGaranties } from "./components/QuoteAnalysisDetailGaranties";
import { QuoteAnalysisDetailHeader } from "./components/QuoteAnalysisDetailHeader";
import { QuoteAnalysisDetailPostes } from "./components/QuoteAnalysisDetailPostes";
import { QuoteAnalysisDetailTechnical } from "./components/QuoteAnalysisDetailTechnical";
import { QuoteAnalysisDetailVerdict } from "./components/QuoteAnalysisDetailVerdict";

interface QuoteAnalysisDetailProps {
	analysis: ProjectAnalysis<QuoteAnalysis.Data>;
}

export function QuoteAnalysisDetail({ analysis }: QuoteAnalysisDetailProps) {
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
		<div className="max-w-6xl mx-auto">
			<PrintLayout headerRight="Rapport Deviscope">
				<QuoteAnalysisDetailHeader
					legalAudit={legalAudit}
					rawExtraction={rawExtraction}
					technicalAnalysis={technicalAnalysis}
					globalScore={globalScore}
					createdAt={analysis.createdAt}
				/>
				<div className="p-6 space-y-6">
					<QuoteAnalysisDetailVerdict
						scoreColor={scoreColor}
						verdict={verdict}
					/>

					<QuoteAnalysisDetailGaranties
						legalAudit={legalAudit}
						categoryControls={categoryControls}
						rawExtraction={rawExtraction}
					/>

					<QuoteAnalysisDetailTechnical technicalAnalysis={technicalAnalysis} />

					<QuoteAnalysisDetailCompany
						rawExtraction={rawExtraction}
						legalAudit={legalAudit}
					/>

					<QuoteAnalysisDetailAmount rawExtraction={rawExtraction} />

					<QuoteAnalysisDetailPostes rawExtraction={rawExtraction} />
				</div>
			</PrintLayout>
			<AnalysisFeedback
				type="quote_analysis"
				analysisId={analysis.id}
				initialRating={analysis.feedbackRating ?? null}
			/>
			{analysis?.groupId && <AnalysisDocuments groupId={analysis.groupId} />}
		</div>
	);
}
