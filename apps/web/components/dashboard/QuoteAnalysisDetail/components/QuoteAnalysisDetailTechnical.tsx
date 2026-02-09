"use client";

import { CheckCircle2, HelpCircle, ShieldAlert } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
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
				{/* 1. Résumé (Update de la barre avec ta couleur Primary) */}
				{technicalAnalysis.visualSummary && (
					<div className="relative pl-6 before:absolute before:left-0 before:top-0 before:bottom-0 before:w-1 before:bg-primary before:rounded-full">
						<p className="text-sm text-slate-600 leading-relaxed italic">
							"{technicalAnalysis.visualSummary}"
						</p>
					</div>
				)}

				<div className="grid grid-cols-1 gap-10">
					{/* 2. Points forts (Utilisation de successGlass) */}
					{strengths.length > 0 && (
						<div>
							<div className="mb-4">
								<Badge variant="successGlass" className="gap-2">
									<CheckCircle2 className="h-3.5 w-3.5" /> Points forts
								</Badge>
							</div>
							<div className="grid grid-cols-1 md:grid-cols-2 gap-2">
								{strengths.map((item, i) => (
									<div
										key={i}
										className="bg-emerald-50/30 border border-emerald-100/50 px-3 py-2 rounded-xl text-[13px] font-medium text-emerald-900 flex items-center gap-2"
									>
										<div className="w-1 h-1 rounded-full bg-emerald-400" />
										{item}
									</div>
								))}
							</div>
						</div>
					)}

					{/* 3. Alertes (Utilisation de destructiveGlass ou destructive) */}
					{redFlags.length > 0 && (
						<div>
							<div className="mb-4">
								<Badge variant="destructiveGlass" className="gap-2">
									<ShieldAlert className="h-3.5 w-3.5" /> Points d'alerte
								</Badge>
							</div>
							<div className="space-y-2">
								{redFlags.map((item, i) => (
									<div
										key={i}
										className="bg-red-50/50 border border-red-100/60 px-4 py-3 rounded-xl flex gap-3 items-center"
									>
										<ShieldAlert className="h-4 w-4 text-red-500 shrink-0" />
										<span className="text-[13px] text-red-950 font-bold leading-tight">
											{item}
										</span>
									</div>
								))}
							</div>
						</div>
					)}

					{/* 4. À clarifier (Utilisation de primaryGlass pour la cohérence) */}
					{missingItems.length > 0 && (
						<div className="bg-slate-50/50 border border-slate-100 rounded-2xl p-6">
							<div className="mb-5">
								<Badge variant="primaryGlass" className="gap-2">
									<HelpCircle className="h-3.5 w-3.5" /> À clarifier
								</Badge>
							</div>
							<ul className="space-y-3">
								{missingItems.map((item, i) => (
									<li
										key={i}
										className="flex items-start gap-3 text-[13px] text-slate-600 font-medium"
									>
										<span className="flex-shrink-0 w-5 h-5 flex items-center justify-center rounded-full bg-primary/10 text-primary font-black text-[10px]">
											?
										</span>
										{item}
									</li>
								))}
							</ul>
						</div>
					)}
				</div>
			</div>
		</AnalysisActionCard>
	);
}
