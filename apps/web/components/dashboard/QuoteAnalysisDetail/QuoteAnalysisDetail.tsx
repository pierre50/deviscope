"use client";

import { safe } from "@deviscope/shared";
import { AlertTriangle, ShieldCheck } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
import { AnalysisActionCard } from "../AnalysisActionCard";
import { QuoteAnalysisDetailAmount } from "./components/QuoteAnalysisDetailAmount";
import { QuoteAnalysisDetailBodacc } from "./components/QuoteAnalysisDetailBodacc";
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
	const data = analysis?.data;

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

	const isSiretValid = legalAudit.siretValid;
	const isCritical = legalAudit.healthStatus === "CRITICAL";
	const isUnknown = !isSiretValid;
	const hasRecidive = (legalAudit.historique?.length || 0) > 1;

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
				variant="neutral"
			>
				<div className="flex flex-col gap-5">
					<QuoteAnalysisDetailBodacc
						legalAudit={legalAudit}
						hasRecidive={hasRecidive}
					/>

					<QuoteAnalysisDetailHealth
						legalAudit={legalAudit}
						isCritical={isCritical}
						isUnknown={isUnknown}
					/>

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
			<QuoteAnalysisDetailDocuments groupId={analysis.groupId} />
		</div>
	);
}
