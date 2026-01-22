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
			expertiseVisuelle: string;
			devisMarkdown: string;
			conseilsTechniques: string[];
			chiffrage: {
				totalTtcProbable: number;
				fourchetteEstimation: { min: number; max: number };
				detailsGeneraux: Array<{
					item: string;
					remarque: string;
					estimationPaliers: string;
				}>;
			};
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
	if (!analysis || !analysis.data) {
		return (
			<div className="p-4 text-slate-500">
				Données d'expertise indisponibles.
			</div>
		);
	}

	const { data, metadata } = analysis;

	// Fallbacks sécurisés avec les nouveaux noms camelCase
	const details = data.chiffrage?.detailsGeneraux || [];
	const totalTtc = data.chiffrage?.totalTtcProbable || 0;
	const range = data.chiffrage?.fourchetteEstimation || { min: 0, max: 0 };
	const confidence = metadata?.confidenceIndex || 0;

	return (
		<div className="space-y-8 py-4">
			{/* Header & Confidence Score */}
			<div className="flex items-center justify-between border-b pb-4">
				<div>
					<div className="flex items-center gap-3">
						<h3 className="text-lg font-bold">Rapport d'Expertise</h3>
						<span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700 uppercase">
							{metadata?.domain || "Général"}
						</span>
					</div>
					<p className="text-sm text-slate-500">
						{metadata?.location} •{" "}
						{metadata?.analyzedAt
							? new Date(metadata.analyzedAt).toLocaleDateString()
							: ""}
					</p>
				</div>
				<div className="text-right">
					<div className="text-[10px] uppercase font-bold text-slate-400">
						Indice de confiance
					</div>
					<div className="text-sm font-bold text-green-600">
						{(confidence * 100).toFixed(0)}%
					</div>
				</div>
			</div>

			{/* Chiffrage Rapide */}
			<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
				<div className="bg-blue-600 text-white rounded-2xl p-5 shadow-sm">
					<p className="text-xs font-medium opacity-80">Total TTC Probable</p>
					<p className="text-2xl font-black">{totalTtc.toLocaleString()} €</p>
				</div>
				<div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 md:col-span-2 flex justify-around items-center">
					<div>
						<p className="text-[10px] uppercase text-slate-400 font-bold">
							Estimation Basse
						</p>
						<p className="text-lg font-bold text-slate-700">
							{range.min.toLocaleString()} €
						</p>
					</div>
					<div className="h-8 w-[1px] bg-slate-200" />
					<div>
						<p className="text-[10px] uppercase text-slate-400 font-bold">
							Estimation Haute
						</p>
						<p className="text-lg font-bold text-slate-700">
							{range.max.toLocaleString()} €
						</p>
					</div>
				</div>
			</div>

			{/* Analyse Visuelle */}
			<div className="bg-slate-50 rounded-xl p-5 border border-slate-200">
				<h4 className="text-sm font-bold flex items-center gap-2 mb-3 text-slate-700">
					<FileText className="h-4 w-4 text-blue-500" /> Analyse visuelle
				</h4>
				<p className="text-sm text-slate-600 leading-relaxed italic">
					{data.expertiseVisuelle || "Aucune analyse visuelle disponible."}
				</p>
			</div>

			{/* Tableau Décomposition */}
			{details.length > 0 && (
				<div className="space-y-4">
					<h4 className="text-sm font-bold flex items-center gap-2 text-slate-700">
						<BarChart3 className="h-4 w-4 text-green-500" /> Décomposition du
						chiffrage
					</h4>
					<div className="border rounded-xl overflow-hidden shadow-sm bg-white">
						<table className="w-full text-left border-collapse">
							<thead className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-500 font-bold">
								<tr>
									<th className="p-3">Poste technique</th>
									<th className="p-3">Estimation</th>
									<th className="p-3">Remarques</th>
								</tr>
							</thead>
							<tbody className="text-sm divide-y divide-slate-100">
								{details.map((row, i) => (
									<tr
										key={i}
										className="hover:bg-slate-50/50 transition-colors"
									>
										<td className="p-3 font-medium text-slate-900">
											{row.item}
										</td>
										<td className="p-3 font-bold text-blue-600">
											{row.estimationPaliers}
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

			{/* Rapport Markdown détaillé */}
			<div className="space-y-4">
				<h4 className="text-sm font-bold flex items-center gap-2 text-slate-700">
					<Info className="h-4 w-4 text-slate-400" /> Rapport détaillé
				</h4>
				<div className="prose prose-sm prose-slate max-w-none border rounded-2xl p-8 bg-white shadow-sm border-slate-200">
					<MarkdownRenderer content={data.devisMarkdown || ""} />
				</div>
			</div>

			{/* Conseils Techniques */}
			{data.conseilsTechniques && data.conseilsTechniques.length > 0 && (
				<div className="space-y-3">
					<h4 className="text-sm font-bold flex items-center gap-2 text-slate-700">
						<AlertTriangle className="h-4 w-4 text-amber-500" /> Conseils de
						l'expert
					</h4>
					<div className="grid grid-cols-1 gap-2">
						{data.conseilsTechniques.map((point, i) => (
							<div
								key={i}
								className="flex items-start gap-3 text-sm bg-amber-50/50 text-amber-900 p-4 rounded-xl border border-amber-100"
							>
								<span className="flex-shrink-0 w-5 h-5 bg-amber-200 text-amber-700 rounded-full flex items-center justify-center text-[10px] font-bold">
									{i + 1}
								</span>
								{point}
							</div>
						))}
					</div>
				</div>
			)}

			<div className="flex justify-center pt-6">
				<Button
					variant="ghost"
					size="sm"
					className="text-slate-400 text-xs"
					onClick={() => window.print()}
				>
					<Download className="h-3 w-3 mr-2" /> Imprimer le rapport
				</Button>
			</div>
		</div>
	);
}
