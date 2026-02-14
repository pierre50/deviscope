"use client";

import { MarkdownRenderer } from "components/ui/MarkdownRenderer"; // À adapter selon ton projet
import { BookOpen, FileText } from "lucide-react";
import { Typography } from "@/components/ui/Typography";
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
			icon={FileText}
			variant="neutral"
			footer={
				<div className="flex w-full items-center justify-between">
					<Typography
						variant="xs"
						color="muted"
						className="flex items-center gap-2"
					>
						<BookOpen className="h-3 w-3" />
						Fin du rapport technique
					</Typography>
					<Typography variant="xs" italic color="muted">
						Généré par Deviscope AI
					</Typography>
				</div>
			}
		>
			<div className="relative">
				<div
					className="prose prose-slate max-w-none 
                    prose-p:text-sm prose-p:leading-relaxed prose-p:text-slate-800
                    prose-headings:font-black prose-headings:tracking-tight prose-headings:text-slate-800
                    prose-h2:text-lg prose-h2:mt-8 prose-h2:mb-4 prose-h2:pb-2 prose-h2:border-b prose-h2:border-slate-100
                    prose-h3:text-sm prose-h3:uppercase prose-h3:tracking-widest prose-h3:text-primary
                    prose-strong:text-slate-800 prose-strong:font-bold
                    prose-ul:list-disc prose-ul:pl-5
                    prose-li:text-sm prose-li:text-slate-800 prose-li:mb-1
                "
				>
					<MarkdownRenderer content={data.devisMarkdown} />
				</div>

				{/* Footer du rapport pour fermer la section */}
			</div>
		</AnalysisActionCard>
	);
}
