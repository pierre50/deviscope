"use client";

import { CircularGauge } from "components/ui/CircularGauge";
import { StatusBadge } from "components/ui/StatusBadge";
import { Check, X } from "lucide-react";
import type {
	DevisDetailedAnalysis,
	FinalRanking,
} from "../ComparisonDetail.types";

interface ComparisonDetailAnalysePerDevisProps {
	analyseParDevis: DevisDetailedAnalysis[];
	classementFinal: FinalRanking[];
}

export function ComparisonDetailAnalysePerDevis({
	analyseParDevis,
	classementFinal,
}: ComparisonDetailAnalysePerDevisProps) {
	if (!analyseParDevis.length) return null;

	return (
		<div className="space-y-4">
			{/* Header "Data Style" : Gris, petit, pro */}
			<h3 className="text-[11px] font-bold text-slate-500 uppercase tracking-widest px-1">
				Analyse détaillée par entreprise
			</h3>
			<div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
				{" "}
				{/* Gap réduit de 6 à 4 */}
				{analyseParDevis.map((devis) => {
					const ranking = classementFinal.find(
						(c) => c.devis === (devis.entreprise || devis.devisId),
					);
					const isFirst = ranking?.rang === 1;

					return (
						<div
							key={devis.devisId}
							className={`flex flex-col bg-white rounded-xl border transition-all ${
								isFirst
									? "border-indigo-200 shadow-sm ring-1 ring-indigo-50"
									: "border-slate-200 shadow-sm"
							}`}
						>
							{/* TOP: IDENTITÉ - Padding réduit à p-4 */}
							<div className="p-4 border-b border-slate-50">
								<div className="flex justify-between items-start gap-3">
									<div className="min-w-0 flex-1">
										<div className="flex items-start gap-2 mb-0.5">
											<div className="flex-1 flex items-center h-[2rem] min-w-0">
												{" "}
												{/* Hauteur réduite de 2.5 à 2 */}
												<h4 className="font-bold text-slate-900 leading-tight line-clamp-2 text-sm">
													{devis.entreprise || "Entreprise inconnue"}
												</h4>
											</div>
											{ranking && (
												<span
													className={`shrink-0 px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider ${
														isFirst
															? "bg-indigo-600 text-white"
															: "bg-slate-100 text-slate-500"
													}`}
												>
													#{ranking.rang}
												</span>
											)}
										</div>
										<p className="text-[9px] text-slate-400 font-mono">
											ID: {devis.devisId.split("-")[0]}
										</p>
									</div>
									<div className="shrink-0 scale-75 origin-top-right -mr-2">
										{" "}
										{/* Scale réduit à 0.75 */}
										<CircularGauge score={devis.noteGlobale * 10} size="sm" />
									</div>
								</div>
							</div>

							{/* MIDDLE: MONTANTS - Padding réduit et texte plus compact */}
							<div className="px-4 py-2 bg-slate-50/50 grid grid-cols-2 gap-2 border-b border-slate-100">
								<div className="text-center">
									<p className="text-[9px] text-slate-400 font-bold uppercase tracking-tight">
										HT
									</p>
									<p className="text-sm font-bold text-slate-700">
										{devis.totalHt.toLocaleString("fr-FR")}€
									</p>
								</div>
								<div className="text-center border-l border-slate-200">
									<p className="text-[9px] text-indigo-400 font-bold uppercase tracking-tight">
										TTC
									</p>
									<p className="text-sm font-bold text-indigo-600">
										{devis.totalTtc.toLocaleString("fr-FR")}€
									</p>
								</div>
							</div>

							{/* BOTTOM: ANALYSE - Padding réduit à p-4 et gap réduit */}
							<div className="p-4 space-y-3 flex-1">
								{devis.conformite && (
									<div className="flex flex-wrap gap-1">
										{Object.entries(devis.conformite).map(([key, val]) => (
											<StatusBadge
												key={key}
												status={val}
												label={key.replace(/([A-Z])/g, " $1")}
											/>
										))}
									</div>
								)}

								<div className="space-y-2.5">
									{devis.pointsForts && (
										<div className="space-y-1">
											<p className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">
												Points forts
											</p>
											<ul className="space-y-0.5">
												{devis.pointsForts.slice(0, 2).map(
													(
														point,
														i, // Limité à 2 points pour la densité
													) => (
														<li
															key={i}
															className="flex items-start gap-1.5 text-[11px] text-slate-600"
														>
															<Check className="h-3 w-3 text-emerald-500 mt-0.5 shrink-0" />
															<span className="line-clamp-1">{point}</span>
														</li>
													),
												)}
											</ul>
										</div>
									)}
									{devis.pointsFaibles && (
										<div className="space-y-1 border-t border-slate-50 pt-2">
											<p className="text-[9px] font-black text-red-500 uppercase tracking-widest">
												Points faibles
											</p>
											<ul className="space-y-0.5">
												{devis.pointsFaibles.slice(0, 2).map((point, i) => (
													<li
														key={i}
														className="flex items-start gap-1.5 text-[11px] text-slate-600"
													>
														<X className="h-3 w-3 text-red-400 mt-0.5 shrink-0" />
														<span className="line-clamp-1">{point}</span>
													</li>
												))}
											</ul>
										</div>
									)}
								</div>
							</div>
						</div>
					);
				})}
			</div>
		</div>
	);
}
