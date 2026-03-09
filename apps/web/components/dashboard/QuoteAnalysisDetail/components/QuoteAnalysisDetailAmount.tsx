import type { QuoteAnalysis } from "@deviscope/shared";
import { safe } from "@deviscope/shared";
import { AlertCircle, Banknote, Calendar, Clock, FileText } from "lucide-react";
import { Callout } from "@/components/ui/Callout";
import { DataPoint } from "@/components/ui/DataPoint";
import { Typography } from "@/components/ui/Typography";
import { AnalysisActionCard } from "../../AnalysisActionCard";

export interface QuoteAnalysisDetailAmountProps {
	rawExtraction: QuoteAnalysis.RawExtraction;
}

export function QuoteAnalysisDetailAmount({
	rawExtraction,
}: QuoteAnalysisDetailAmountProps) {
	return (
		<AnalysisActionCard title="Conditions Financières">
			<div className="space-y-5">
				<div className="flex flex-col md:flex-row gap-3">
					<Callout variant="muted" className="flex-1">
						<Typography variant="p">Total HT</Typography>
						<Typography variant="h3">
							{safe(rawExtraction.totalHt, 0).toLocaleString("fr-FR")} €
						</Typography>
					</Callout>
					<Callout variant="dark" className="flex-1">
						<Typography variant="p" color="white">
							Total TTC
						</Typography>

						<Typography variant="h2" color="white" bold>
							{safe(rawExtraction.totalTtc, 0).toLocaleString("fr-FR")} €
						</Typography>
					</Callout>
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
