"use client";

import { safe } from "@deviscope/shared";
import { AlertTriangle, ShieldCheck } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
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
import { buildingCaseCritical, buildingCaseGood, buildingCaseAverage } from "./mockData/buildingCase";
import type { QuoteAnalysisProps } from "./QuoteAnalysisDetail.types";

export function QuoteAnalysisDetail({ analysis }: QuoteAnalysisProps) {
	const data = buildingCaseCritical?.analysis?.data || analysis?.data;

	if (!data) {
		return (
			<EmptyState
				icon={AlertTriangle}
				title="Aucune donnée d'analyse disponible"
				description="Le devis n'a pas pu être interprété."
			/>
		);
	}

	const rawExtraction = data.rawExtraction ?? {};
	const legalAudit = data.legalAudit ?? {};
	const technicalAnalysis = data.technicalAnalysis ?? {};
	const verdict = data.verdict ?? {};
	const categoryControls = data.categoryControls;

	const globalScore = safe(verdict.globalScore, 0);

	const scoreColor =
		globalScore >= 80 ? "success" : globalScore >= 60 ? "default" : "error";

	return (
		<div className="max-w-6xl mx-auto space-y-6 ">
			{/* HEADER */}
			<QuoteAnalysisDetailHeader
				legalAudit={legalAudit}
				rawExtraction={rawExtraction}
				technicalAnalysis={technicalAnalysis}
				globalScore={globalScore}
			/>

			{/* VERDICT */}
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

			{/* INFOS ENTREPRISE */}
			<QuoteAnalysisDetailCompany
				rawExtraction={rawExtraction}
				legalAudit={legalAudit}
			/>

			{/* MONTANTS */}
			<QuoteAnalysisDetailAmount rawExtraction={rawExtraction} />

			{/* POSTES */}
			<QuoteAnalysisDetailPostes rawExtraction={rawExtraction} />

			{/* DOCUMENTS SOURCES */}
			{analysis?.groupId && (
				<QuoteAnalysisDetailDocuments groupId={analysis.groupId} />
			)}
		</div>
	);
}
