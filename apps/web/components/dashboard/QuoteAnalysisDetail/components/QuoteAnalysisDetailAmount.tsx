"use client";

import { safe } from "@deviscope/shared";
import { AlertCircle, Calendar, Clock, Euro, FileText } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { DataPoint } from "@/components/ui/DataPoint";
import { AnalysisActionCard } from "../../AnalysisActionCard";
import type { RawExtraction } from "../QuoteAnalysisDetail.types";

export interface QuoteAnalysisDetailAmountProps {
	rawExtraction: RawExtraction;
}

export function QuoteAnalysisDetailAmount({
	rawExtraction,
}: QuoteAnalysisDetailAmountProps) {
	return (
		<AnalysisActionCard
			title="Conditions Financières"
			icon={<Euro className="h-5 w-5 text-slate-400" />}
			variant="neutral"
		>
			<div className="space-y-5">
				{/* Section Prix : On garde ton design contrasté qui est top */}
				<div className="space-y-2">
					<div className="flex justify-between items-center px-4 py-3 bg-slate-50 rounded-lg border border-slate-100">
						<span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
							Total HT
						</span>
						<span className="text-lg font-bold text-slate-700">
							{safe(rawExtraction.totalHt, 0).toLocaleString("fr-FR")} €
						</span>
					</div>

					<div className="flex justify-between items-center px-4 py-4 bg-slate-900 rounded-xl text-white shadow-lg shadow-slate-200">
						<span className="text-[10px] font-black uppercase opacity-60 tracking-[0.2em]">
							Total TTC
						</span>
						<span className="text-2xl font-black italic-none">
							{safe(rawExtraction.totalTtc, 0).toLocaleString("fr-FR")} €
						</span>
					</div>
				</div>

				{/* Métadonnées : On affine la grille */}
				<div className="grid grid-cols-2 gap-y-4 gap-x-2 pt-2">
					<DataPoint
						icon={Calendar}
						label="Date du devis"
						value={
							rawExtraction.dateDevis
								? new Date(rawExtraction.dateDevis).toLocaleDateString("fr-FR")
								: "Non précisée"
						}
					/>
					<DataPoint
						icon={FileText}
						label="N° Devis"
						value={rawExtraction.numeroDevis}
					/>
					<DataPoint
						icon={Clock}
						label="Délai d'exécution"
						value={rawExtraction.delaiExecution}
					/>
					<DataPoint
						icon={AlertCircle}
						label="Délai de validité"
						value={rawExtraction.validite}
					/>
				</div>

				{/* Conditions de paiement */}
				{rawExtraction.conditionsPaiement && (
					<div className="mt-2 p-3 bg-slate-50 border border-slate-100 rounded-xl">
						{/* On utilise ici le Badge variant="primaryGlass" pour le label du bloc */}
						<div className="mb-2">
							<Badge variant="primaryGlass" size="xs" className="px-1.5 py-0">
								Paiement
							</Badge>
						</div>

						<p className="text-[11px] text-slate-600 leading-relaxed font-medium">
							{rawExtraction.conditionsPaiement}
						</p>
					</div>
				)}
			</div>
		</AnalysisActionCard>
	);
}
