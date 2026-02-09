"use client";

import { CircularGauge } from "components/ui/CircularGauge";
import { Building2, Check, Trophy, X } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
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

	// 1. TRI : On trie par le rang du classement final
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
		<div className="space-y-6">
			<h3 className="text-[11px] font-black text-slate-500 uppercase tracking-[0.2em] px-1">
				Analyse comparative par entreprise
			</h3>

			<div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5">
				{sortedDevis.map((devis) => {
					const ranking = classementFinal.find(
						(c) => c.devis === (devis.entreprise || devis.devisId),
					);
					const isFirst = ranking?.rang === 1;

					return (
						<div
							key={devis.devisId}
							className={`flex flex-col bg-white rounded-2xl border transition-all duration-300 ${
								isFirst
									? "border-primary/40 shadow-lg shadow-primary/5 ring-1 ring-primary/10"
									: "border-slate-200 shadow-sm"
							}`}
						>
							{/* HEADER : Identité & Score */}
							<div
								className={`p-5 border-b ${isFirst ? "bg-primary/5" : "bg-slate-50/30"}`}
							>
								<div className="flex justify-between items-start gap-3">
									<div className="min-w-0 flex-1">
										<div className="flex items-center gap-2 mb-2">
											{isFirst ? (
												<Badge
													variant="primaryGlass"
													size="xs"
													className="animate-pulse"
												>
													<Trophy className="h-3 w-3 mr-1" /> Gagnant
												</Badge>
											) : (
												<Badge
													variant="outline"
													size="xs"
													className="font-black"
												>
													Rang #{ranking?.rang}
												</Badge>
											)}
										</div>
										<h4 className="font-black text-slate-900 leading-tight text-base line-clamp-1">
											{devis.entreprise || "Entreprise inconnue"}
										</h4>
										<p className="text-[10px] text-slate-400 font-mono mt-1">
											Réf:{" "}
											{devis.devisId?.split("-")[0]?.toUpperCase() ?? "N/A"}
										</p>
									</div>
								</div>
							</div>

							{/* MONTANTS : Style ValueBox */}
							<div className="grid grid-cols-2 divide-x divide-slate-100 border-b border-slate-100">
								<div className="px-5 py-3">
									<p className="text-[9px] text-slate-400 font-black uppercase tracking-widest mb-0.5">
										Total HT
									</p>
									<p className="text-sm font-bold text-slate-700">
										{devis.totalHt.toLocaleString("fr-FR")} €
									</p>
								</div>
								<div className="px-5 py-3 bg-slate-50/30">
									<p className="text-[9px] text-primary font-black uppercase tracking-widest mb-0.5">
										Total TTC
									</p>
									<p className="text-base font-black text-primary">
										{devis.totalTtc.toLocaleString("fr-FR")} €
									</p>
								</div>
							</div>

							{/* ANALYSE : Points clés */}
							<div className="p-5 space-y-5 flex-1">
								{/* Conformité via tes nouveaux Badges */}
								{devis.conformite && (
									<div className="flex flex-wrap gap-1.5">
										{Object.entries(devis.conformite).map(([key, val]) => (
											<Badge
												key={key}
												variant={
													val === true ? "successGlass" : "destructiveGlass"
												}
												size="xs"
												className="capitalize py-1"
											>
												{key.replace(/([A-Z])/g, " $1")}
											</Badge>
										))}
									</div>
								)}

								{/* Points Forts / Faibles épurés */}
								<div className="space-y-4">
									<div className="space-y-2">
										<p className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.15em] flex items-center gap-1.5">
											<Check className="h-3 w-3" /> Points forts
										</p>
										<ul className="space-y-1.5 pl-1">
											{(devis.pointsForts || []).slice(0, 2).map((point, i) => (
												<li
													key={i}
													className="text-[11px] text-slate-600 leading-tight font-medium"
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
												.slice(0, 2)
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
						</div>
					);
				})}
			</div>
		</div>
	);
}
