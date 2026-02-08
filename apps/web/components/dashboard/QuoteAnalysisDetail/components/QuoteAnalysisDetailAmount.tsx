"use client";

import { safe } from "@deviscope/shared";
import { AlertCircle, Calendar, Clock, Euro, FileText } from "lucide-react";
import type { RawExtraction } from "../QuoteAnalysisDetail.types";

export interface QuoteAnalysisDetailAmountProps {
	rawExtraction: RawExtraction;
}

export function QuoteAnalysisDetailAmount({
	rawExtraction,
}: QuoteAnalysisDetailAmountProps) {
	return (
		<div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
			{/* Header cohérent avec le bloc Entreprise */}
			<div className="p-4 border-b border-slate-50 bg-slate-50/50">
				<h3 className="font-bold text-[11px] text-slate-500 uppercase tracking-widest flex items-center gap-2">
					<Euro className="h-3.5 w-3.5" />
					Conditions Financières
				</h3>
			</div>

			<div className="p-5 space-y-4">
				{/* Section Prix */}
				<div className="space-y-2">
					<div className="flex justify-between items-center px-4 py-3 bg-slate-50 rounded-lg border border-slate-100">
						<span className="text-xs font-semibold text-slate-500 uppercase">
							Total HT
						</span>
						<span className="text-lg font-bold text-slate-800">
							{safe(rawExtraction.totalHt, 0).toLocaleString("fr-FR")} €
						</span>
					</div>

					<div className="flex justify-between items-center px-4 py-4 bg-slate-900 rounded-lg text-white shadow-inner">
						<span className="text-xs font-bold uppercase opacity-70 tracking-wider">
							Total TTC
						</span>
						<span className="text-2xl font-black">
							{safe(rawExtraction.totalTtc, 0).toLocaleString("fr-FR")} €
						</span>
					</div>
				</div>

				{/* Grille de métadonnées discrète */}
				<div className="grid grid-cols-2 gap-3 pt-2">
					<MetaItem
						icon={Calendar}
						label="Date"
						value={
							rawExtraction.dateDevis
								? new Date(rawExtraction.dateDevis).toLocaleDateString("fr-FR")
								: null
						}
					/>
					<MetaItem
						icon={FileText}
						label="N° Devis"
						value={rawExtraction.numeroDevis}
					/>
					<MetaItem
						icon={Clock}
						label="Délai"
						value={rawExtraction.delaiExecution}
					/>
					<MetaItem
						icon={AlertCircle}
						label="Validité"
						value={rawExtraction.validite}
					/>
				</div>

				{/* Conditions de paiement : On garde l'alerte si elle existe car c'est important */}
				{rawExtraction.conditionsPaiement && (
					<div className="mt-2 p-3 bg-amber-50/50 border border-amber-100 rounded-lg">
						<p className="text-[10px] font-black text-amber-800 uppercase mb-1">
							Paiement
						</p>
						<p className="text-[11px] text-amber-900 leading-snug">
							{rawExtraction.conditionsPaiement}
						</p>
					</div>
				)}
			</div>
		</div>
	);
}

// Petit helper pour les icônes de métadonnées
function MetaItem({
	icon: Icon,
	label,
	value,
}: {
	icon: any;
	label: string;
	value?: string | null;
}) {
	if (!value) return null;
	return (
		<div className="flex items-center gap-2">
			<Icon className="h-3.5 w-3.5 text-slate-300" />
			<div className="min-w-0">
				<p className="text-[10px] text-slate-400 font-medium leading-none mb-0.5">
					{label}
				</p>
				<p className="text-xs text-slate-600 font-bold truncate">{value}</p>
			</div>
		</div>
	);
}
