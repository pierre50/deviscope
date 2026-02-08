"use client";

import { safe } from "@deviscope/shared";
import { FileText } from "lucide-react";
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
		<div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
			{/* Header cohérent avec les autres blocs */}
			<div className="p-4 border-b border-slate-50 bg-slate-50/50">
				<h3 className="font-bold text-[11px] text-slate-500 uppercase tracking-widest flex items-center gap-2">
					<FileText className="h-3.5 w-3.5" />
					Détail des postes ({postes.length})
				</h3>
			</div>

			<div className="overflow-x-auto">
				<table className="w-full text-sm">
					<thead>
						<tr className="bg-slate-50/50 border-b border-slate-100">
							<th className="text-left p-4 text-[10px] font-bold text-slate-400 uppercase">
								Désignation
							</th>
							<th className="text-center p-4 text-[10px] font-bold text-slate-400 uppercase">
								Qté
							</th>
							<th className="text-right p-4 text-[10px] font-bold text-slate-400 uppercase">
								P.U. HT
							</th>
							<th className="text-right p-4 text-[10px] font-bold text-slate-400 uppercase">
								Total TTC
							</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-slate-50">
						{postes.map((p, i) => (
							<tr key={i} className="hover:bg-slate-50/30 transition-colors">
								<td className="p-4">
									<p className="font-medium text-slate-700 leading-tight">
										{p.label || "—"}
									</p>
								</td>
								<td className="p-4 text-center text-slate-500">
									{safe(p.quantite, 0)}
								</td>
								<td className="p-4 text-right text-slate-500 font-mono text-xs">
									{safe(p.prixUnitaireHt, 0).toLocaleString("fr-FR")} €
								</td>
								<td className="p-4 text-right">
									<span className="font-bold text-slate-900">
										{safe(p.totalTtc, 0).toLocaleString("fr-FR")} €
									</span>
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</div>
	);
}
