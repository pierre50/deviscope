"use client";

import { BarChart3 } from "lucide-react";
import { AnalysisActionCard } from "../../AnalysisActionCard";
import { AnalysisTableTemplate } from "../../AnalysisTableTemplate";
import type { SimulationItem } from "../SimulationDetail.types";

interface SimulationDetailTechnicalProps {
	details: SimulationItem[];
}

export function SimulationDetailTechnical({
	details,
}: SimulationDetailTechnicalProps) {
	return (
		<AnalysisActionCard
			title="Décomposition des postes techniques"
			icon={<BarChart3 className="h-5 w-5 text-primary" />}
			variant="neutral"
			noPadding
		>
			{details.length > 0 ? (
				<AnalysisTableTemplate
					headers={[
						"Désignation / Quantité",
						"Main d'œuvre",
						"Fournitures",
						"Total HT",
					]}
					rows={details.map((row, i) => (
						<tr
							key={i}
							className="hover:bg-slate-50/50 transition-colors group"
						>
							{/* Désignation & Qté : Alignement gauche avec padding compensé */}
							<td className="p-4 pl-10">
								<div className="font-black text-slate-700 text-xs">
									{row.item || "—"}
								</div>
								<div className="text-[10px] text-slate-400 mt-1 flex items-center gap-2 font-medium">
									<span className="bg-slate-100 px-1.5 py-0.5 rounded-md italic">
										Qté: {row.quantite || "—"}
									</span>
									{row.remarque && (
										<span className="truncate max-w-[200px]">
											{row.remarque}
										</span>
									)}
								</div>
							</td>

							{/* Main d'oeuvre : Centré */}
							<td className="p-4 text-center">
								<div className="flex flex-col items-center">
									<span className="text-slate-600 font-bold text-xs uppercase">
										{row.tempsEstime || "—"}
									</span>
									{row.tauxHoraire && (
										<span className="text-[9px] text-slate-400 font-mono italic">
											{row.tauxHoraire}
										</span>
									)}
								</div>
							</td>

							{/* Fournitures : Droite */}
							<td className="p-4 text-right text-slate-600 font-bold text-xs">
								{row.fournitures || "—"}
							</td>

							{/* Total HT : Droite avec padding compensé */}
							<td className="p-4 pr-10 text-right">
								<span className="font-black text-primary text-sm">
									{row.totalHt || "—"}
								</span>
							</td>
						</tr>
					))}
				/>
			) : (
				<div className="p-10 text-center">
					<p className="text-sm text-slate-400 italic">
						Aucun poste détaillé fourni.
					</p>
				</div>
			)}
		</AnalysisActionCard>
	);
}
