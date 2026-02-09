"use client";

import { safe } from "@deviscope/shared";
import { FileText } from "lucide-react";
import { AnalysisActionCard } from "../../AnalysisActionCard";
import { AnalysisTableTemplate } from "../../AnalysisTableTemplate";
import type { RawExtraction } from "../QuoteAnalysisDetail.types";

export interface QuoteAnalysisDetailPostesProps {
	rawExtraction: RawExtraction;
}

export function QuoteAnalysisDetailPostes({
	rawExtraction,
}: QuoteAnalysisDetailPostesProps) {
	const postes = rawExtraction.postes ?? [];
	if (postes.length === 0) return null;

	return (
		<AnalysisActionCard
			noPadding
			title={`Détail des postes (${postes.length})`}
			icon={<FileText className="h-5 w-5 text-slate-400" />}
		>
			<AnalysisTableTemplate
				headers={["Désignation", "Qté", "P.U. HT", "Total TTC"]}
				rows={postes.map((p, i) => (
					<tr key={i} className="hover:bg-slate-50/30 transition-colors group">
						<td className="p-4 pl-10 font-bold text-slate-700 text-xs">
							{p.label || "—"}
						</td>
						<td className="p-4 text-center text-slate-500 font-medium italic">
							{safe(p.quantite, 0)}
						</td>
						<td className="p-4 text-right text-slate-400 font-mono text-[11px]">
							{safe(p.prixUnitaireHt, 0).toLocaleString("fr-FR")} €
						</td>
						<td className="p-4 pr-10 text-right font-black text-slate-900">
							{safe(p.totalTtc, 0).toLocaleString("fr-FR")} €
						</td>
					</tr>
				))}
			/>
		</AnalysisActionCard>
	);
}
