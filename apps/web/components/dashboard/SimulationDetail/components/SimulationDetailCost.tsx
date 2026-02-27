"use client";

import type { SimulationAnalysis } from "@deviscope/shared";
import { TrendingDown, TrendingUp } from "lucide-react";
import { Callout } from "@/components/ui/Callout";
import { Typography } from "@/components/ui/Typography";

interface SimulationDetailCostProps {
	chiffrage: SimulationAnalysis.FinancialSimulation;
}

export function SimulationDetailCost({ chiffrage }: SimulationDetailCostProps) {
	return (
		<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
			<Callout>
				<Typography bold>Estimation Probable</Typography>
				<Typography variant="h2" color="primary">
					{chiffrage.totalTtcProbable?.toLocaleString("fr-FR") ?? "—"} €
				</Typography>
				<Typography variant="xs" color="muted">
					TTC (incluant TVA estimée)
				</Typography>
			</Callout>

			<Callout>
				<Typography bold className="flex items-center gap-2">
					<TrendingDown className="text-success h-4 w-4" />
					Fourchette Basse
				</Typography>
				<Typography variant="h2">
					{chiffrage.fourchetteEstimation?.min?.toLocaleString("fr-FR") ?? "—"}{" "}
					€
				</Typography>
			</Callout>

			<Callout>
				<Typography bold className="flex items-center gap-2">
					<TrendingUp className="text-destructive h-4 w-4" />
					Fourchette Haute
				</Typography>
				<Typography variant="h2">
					{chiffrage.fourchetteEstimation?.max?.toLocaleString("fr-FR") ?? "—"}{" "}
					€
				</Typography>
			</Callout>
		</div>
	);
}
