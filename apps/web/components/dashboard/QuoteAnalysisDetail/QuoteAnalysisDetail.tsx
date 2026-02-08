"use client";

import {
	AlertCircle,
	AlertTriangle,
	CheckCircle2,
	Info,
	ListChecks,
	ShieldAlert,
} from "lucide-react";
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

const safe = <T,>(v: T | undefined | null, fallback: T): T =>
	v === undefined || v === null ? fallback : v;

export function QuoteAnalysisDetail({ analysis }: QuoteAnalysisProps) {
	const data = analysis?.data;

	if (!data) {
		return (
			<div className="max-w-4xl mx-auto p-12 text-center text-slate-500">
				<AlertTriangle className="mx-auto mb-4 h-10 w-10 text-amber-500" />
				<p className="font-semibold">Aucune donnée d'analyse disponible</p>
				<p className="text-sm">Le devis n'a pas pu être interprété.</p>
			</div>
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

	const strengths = technicalAnalysis.strengths ?? [];
	const redFlags = technicalAnalysis.redFlags ?? [];
	const missingItems = technicalAnalysis.missingItems ?? [];

	const globalScore = safe(verdict.globalScore, 0);

	const scoreColor =
		globalScore >= 80 ? "emerald" : globalScore >= 60 ? "amber" : "red";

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

			<div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
				{/* En-tête de section unique */}
				<div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
					<h2 className="font-bold text-slate-800 flex items-center gap-2">
						Audit de conformité & Garanties
					</h2>
				</div>

				{/* HISTORIQUE BODACC */}
				<QuoteAnalysisDetailBodacc
					legalAudit={legalAudit}
					hasRecidive={hasRecidive}
				/>

				{/* Zone Santé : En pleine largeur mais discrète */}
				<div className="p-6 border-b border-slate-100 bg-slate-50/20">
					<QuoteAnalysisDetailHealth
						legalAudit={legalAudit}
						isCritical={isCritical}
						isUnknown={isUnknown}
					/>
				</div>

				{/* Zone Contrôles : Grille de cartes */}
				<div className="p-6 bg-white">
					<QuoteAnalysisDetailControls
						categoryControls={categoryControls}
						legalAudit={legalAudit}
					/>
				</div>
			</div>

			<QuoteAnalysisDetailTechnical technicalAnalysis={technicalAnalysis} />

			<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
				{/* INFOS ENTREPRISE */}
				<QuoteAnalysisDetailCompany
					rawExtraction={rawExtraction}
					legalAudit={legalAudit}
				/>

				{/* MONTANTS */}
				<QuoteAnalysisDetailAmount rawExtraction={rawExtraction} />
			</div>

			{/* POSTES */}
			<QuoteAnalysisDetailPostes rawExtraction={rawExtraction} />

			{/* DOCUMENTS SOURCES */}
			<QuoteAnalysisDetailDocuments groupId={analysis.groupId} />
		</div>
	);
}
