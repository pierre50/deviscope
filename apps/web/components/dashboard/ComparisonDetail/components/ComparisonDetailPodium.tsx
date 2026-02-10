"use client";

import { CircularGauge } from "components/ui/CircularGauge";
import { Award, Check, X } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { AnalysisActionCard } from "../../AnalysisActionCard";
import type {
	DevisDetailedAnalysis,
	FinalRanking,
} from "../ComparisonDetail.types";

interface ComparisonDetailPodiumProps {
	classementFinal: FinalRanking[];
	analyseParDevis: DevisDetailedAnalysis[];
}

export function ComparisonDetailPodium({
	classementFinal,
	analyseParDevis,
}: ComparisonDetailPodiumProps) {
	if (!classementFinal || classementFinal.length === 0) return null;

	// Trier par rang
	const sortedDevis = [...analyseParDevis].sort((a, b) => {
		const rankA =
			classementFinal.find((c) => c.devis === (a.entreprise || a.devisId))
				?.rang || 99;
		const rankB =
			classementFinal.find((c) => c.devis === (b.entreprise || b.devisId))
				?.rang || 99;
		return rankA - rankB;
	});

	return (
		<AnalysisActionCard title="Classement comparatif" icon={Award} noPadding>
			<div className="divide-y divide-slate-100">
				{classementFinal.map((ranking) => {
					const devis = sortedDevis.find(
						(d) =>
							d.entreprise === ranking.devis || d.devisId === ranking.devis,
					);
					const isWinner = ranking.rang === 1;

					return (
						<div
							key={ranking.rang}
							className={`flex flex-col gap-5 p-6 transition-colors ${
								isWinner ? "bg-slate-50/60" : "hover:bg-slate-50/20"
							}`}
						>
							{/* TOP : Rang + Titre + Score */}
							<div className="flex items-start gap-4">
								{/* Rang */}
								<div className="shrink-0 flex flex-col items-center min-w-[40px]">
									<span
										className={`text-3xl font-black ${
											isWinner ? "text-primary" : "text-slate-300"
										}`}
									>
										{ranking.rang}
									</span>
								</div>

								{/* Titre + Justification */}
								<div className="flex-1 min-w-0">
									<div className="flex items-center gap-2 mb-2 flex-wrap">
										<h4 className="font-bold text-slate-900 text-base">
											{ranking.devis}
										</h4>
										{isWinner && (
											<Badge variant="default" size="xs">
												Recommandé
											</Badge>
										)}
									</div>
									<p className="text-sm text-slate-600 leading-relaxed">
										{ranking.justification}
									</p>
								</div>

								{/* Score */}
								<div className="shrink-0">
									<CircularGauge score={ranking.note * 10} size="sm" />
								</div>
							</div>

							{/* DÉTAILS : Montants + Infos */}
							{devis && (
								<div className="flex flex-col gap-4 pl-12 border-l-2 border-slate-100">
									{/* Montants */}
									<div className="grid grid-cols-2 gap-4">
										<div className="bg-white/50 p-3 rounded-[var(--radius)] border border-slate-100">
											<p className="text-[9px] text-slate-400 font-black uppercase tracking-widest mb-1">
												Total HT
											</p>
											<p className="text-base font-bold text-slate-800">
												{devis.totalHt.toLocaleString("fr-FR")} €
											</p>
										</div>
										<div
											className={`p-3 rounded-[var(--radius)] border ${
												isWinner
													? "bg-primary/5 border-primary/20"
													: "bg-slate-50 border-slate-200"
											}`}
										>
											<p
												className={`text-[9px] font-black uppercase tracking-widest mb-1 ${
													isWinner ? "text-primary" : "text-slate-400"
												}`}
											>
												Total TTC
											</p>
											<p
												className={`text-base font-black ${
													isWinner ? "text-primary" : "text-slate-800"
												}`}
											>
												{devis.totalTtc.toLocaleString("fr-FR")} €
											</p>
										</div>
									</div>

									{/* Conformité */}
									{devis.conformite && (
										<div className="flex flex-wrap gap-2">
											{Object.entries(devis.conformite).map(([key, val]) => (
												<Badge
													key={key}
													variant={
														val === true ? "successGlass" : "destructiveGlass"
													}
													size="xs"
													className="capitalize"
												>
													{key.replace(/([A-Z])/g, " $1").trim()}
												</Badge>
											))}
										</div>
									)}

									{/* Points Forts / Faibles */}
									<div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
										<div className="space-y-2">
											<p className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.15em] flex items-center gap-1.5">
												<Check className="h-3 w-3" /> Points forts
											</p>
											<ul className="space-y-1.5 pl-1">
												{(devis.pointsForts || [])
													.slice(0, 3)
													.map((point, i) => (
														<li
															key={i}
															className="text-[11px] text-slate-600 leading-tight"
														>
															• {point}
														</li>
													))}
											</ul>
										</div>

										<div className="space-y-2">
											<p className="text-[10px] font-black text-red-500 uppercase tracking-[0.15em] flex items-center gap-1.5">
												<X className="h-3 w-3" /> Vigilances
											</p>
											<ul className="space-y-1.5 pl-1">
												{(devis.pointsFaibles || [])
													.slice(0, 3)
													.map((point, i) => (
														<li
															key={i}
															className="text-[11px] text-slate-500 leading-tight"
														>
															• {point}
														</li>
													))}
											</ul>
										</div>
									</div>
								</div>
							)}
						</div>
					);
				})}
			</div>
		</AnalysisActionCard>
	);
}
