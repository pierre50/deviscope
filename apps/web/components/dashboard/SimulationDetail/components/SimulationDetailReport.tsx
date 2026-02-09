"use client";

import { MarkdownRenderer } from "components/ui/MarkdownRenderer"; // À adapter selon ton projet
import { BookOpen, FileText } from "lucide-react";
import { AnalysisActionCard } from "../../AnalysisActionCard";
import type { SimulationData } from "../SimulationDetail.types";

interface SimulationDetailReportProps {
	data?: SimulationData;
}

export function SimulationDetailReport({ data }: SimulationDetailReportProps) {
	if (!data?.devisMarkdown) return null;

	return (
		<AnalysisActionCard
			title="Rapport d'expertise détaillé"
			icon={<FileText className="h-5 w-5 text-slate-400" />}
			variant="neutral"
		>
			<div className="relative">
				<div
					className="prose prose-slate max-w-none 
                    prose-p:text-sm prose-p:leading-relaxed prose-p:text-slate-600
                    prose-headings:font-black prose-headings:tracking-tight prose-headings:text-slate-800
                    prose-h2:text-lg prose-h2:mt-8 prose-h2:mb-4 prose-h2:pb-2 prose-h2:border-b prose-h2:border-slate-100
                    prose-h3:text-sm prose-h3:uppercase prose-h3:tracking-widest prose-h3:text-primary
                    prose-strong:text-slate-900 prose-strong:font-bold
                    prose-ul:list-disc prose-ul:pl-5
                    prose-li:text-sm prose-li:text-slate-600 prose-li:mb-1
                "
				>
					<MarkdownRenderer content={data.devisMarkdown} />
				</div>

				{/* Footer du rapport pour fermer la section */}
				<div className="mt-10 pt-6 border-t border-slate-50 flex items-center justify-between">
					<div className="flex items-center gap-2 text-[10px] font-black text-slate-300 uppercase tracking-widest">
						<BookOpen className="h-3 w-3" />
						Fin du rapport technique
					</div>
					<div className="text-[10px] italic text-slate-400">
						Généré par Deviscope AI
					</div>
				</div>
			</div>
		</AnalysisActionCard>
	);
}
