"use client";

import { safe } from "@deviscope/shared";
import {
	AlertCircle,
	Banknote,
	Calendar,
	Clock,
	Euro,
	FileText,
} from "lucide-react";
import { Callout } from "@/components/ui/Callout";
import { DataPoint } from "@/components/ui/DataPoint";
import { Typography } from "@/components/ui/Typography";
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
			icon={Euro}
			variant="neutral"
		>
			<div className="space-y-5">
				<div className="space-y-2">
					<Callout
						variant="muted"
						className="flex justify-between items-center px-4 py-3"
					>
						<Typography variant="p">Total HT</Typography>
						<Typography variant="h3">
							{safe(rawExtraction.totalHt, 0).toLocaleString("fr-FR")} €
						</Typography>
					</Callout>

					<div className="flex justify-between items-center px-4 py-4 bg-slate-900 rounded-[var(--radius)] text-white shadow-lg shadow-slate-200">
						<Typography variant="p" color="white">
							Total TTC
						</Typography>

						<Typography variant="h2" color="white" bold>
							{safe(rawExtraction.totalTtc, 0).toLocaleString("fr-FR")} €
						</Typography>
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
					<DataPoint
						icon={Banknote}
						label="Paiement"
						value={rawExtraction.conditionsPaiement}
					/>
				</div>
			</div>
		</AnalysisActionCard>
	);
}
