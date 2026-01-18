"use client";

import {
	AlertTriangle,
	BarChart3,
	Download,
	FileText,
	Info,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { MarkdownRenderer } from "../ui/MarkdownRenderer";

interface AnalysisProps {
	analysis: {
		id: string;
		data: {
			expertise: string;
			devisMarkdown: string;
			technicalPoints: string[];
			priceRange: { min: number; max: number };
			breakdown: any;
		};
		metadata: {
			domain: string;
			location: string;
			analyzedAt: string;
			confidenceIndex: number;
		};
	};
}

export function ExpertiseDetail({ analysis }: AnalysisProps) {
	const { data, metadata } = analysis;
	const details = data.breakdown?.details_generaux || [];

	if (!data) return null;

	return (
		<div className="space-y-8 py-4">
			{/* 1. Header (Date & Imprimer) */}
			<div className="flex items-center justify-between border-b pb-4">
				<div>
					<h3 className="text-lg font-bold">Détails de l'expertise</h3>
					<p className="text-sm text-slate-500">
						Généré le{" "}
						{metadata?.analyzedAt
							? new Date(metadata.analyzedAt).toLocaleDateString()
							: "Date inconnue"}
					</p>
				</div>
				<Button
					variant="outline"
					size="sm"
					className="gap-2"
					onClick={() => window.print()}
				>
					<Download className="h-4 w-4" /> Imprimer
				</Button>
			</div>

			{/* 2. Constat de l'expert */}
			<div className="bg-slate-50 rounded-xl p-5 border border-slate-200">
				<h4 className="text-sm font-bold flex items-center gap-2 mb-3 text-slate-700">
					<FileText className="h-4 w-4 text-blue-500" /> Constat de l'expert
				</h4>
				<p className="text-sm text-slate-600 leading-relaxed italic">
					"{data.expertise}"
				</p>
			</div>

			{/* 3. NOUVEAU : Tableau des Paliers d'Expertise */}
			{details.length > 0 && (
				<div className="space-y-4">
					<h4 className="text-sm font-bold flex items-center gap-2 text-slate-700">
						<BarChart3 className="h-4 w-4 text-green-500" /> Estimation par
						postes
					</h4>
					<div className="border rounded-xl overflow-hidden shadow-sm">
						<table className="w-full text-left border-collapse">
							<thead className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-500 font-bold">
								<tr>
									<th className="p-3">Poste</th>
									<th className="p-3">Estimation</th>
									<th className="p-3">Remarque</th>
								</tr>
							</thead>
							<tbody className="text-sm divide-y divide-slate-100">
								{details.map((row: any, i: number) => (
									<tr key={i} className="hover:bg-slate-50/50">
										<td className="p-3 font-medium text-slate-900">
											{row.item}
										</td>
										<td className="p-3 font-bold text-blue-600 whitespace-nowrap">
											{row.estimation_paliers}
										</td>
										<td className="p-3 text-slate-500 text-xs italic">
											{row.remarque}
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				</div>
			)}

			{/* 4. Rapport Markdown complet */}
			<div className="space-y-4">
				<h4 className="text-sm font-bold flex items-center gap-2 text-slate-700">
					<Info className="h-4 w-4 text-slate-400" /> Rapport détaillé
				</h4>
				<div className="prose prose-sm prose-slate max-w-none border rounded-2xl p-6 bg-white shadow-sm">
					<MarkdownRenderer content={data.devisMarkdown} />
				</div>
			</div>

			{/* 5. Points de vigilance */}
			{data.technicalPoints && data.technicalPoints.length > 0 && (
				<div className="space-y-3">
					<h4 className="text-sm font-bold flex items-center gap-2">
						<AlertTriangle className="h-4 w-4 text-amber-500" /> Points de
						vigilance
					</h4>
					<div className="grid grid-cols-1 md:grid-cols-2 gap-2">
						{data.technicalPoints.map((point, i) => (
							<div
								key={i}
								className="text-xs bg-amber-50 text-amber-800 p-3 rounded-lg border border-amber-100"
							>
								• {point}
							</div>
						))}
					</div>
				</div>
			)}
		</div>
	);
}
