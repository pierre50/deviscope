"use client";

import type { SimulationAnalysis } from "@deviscope/shared";
import { Badge } from "@/components/ui/Badge";
import { Typography } from "@/components/ui/Typography";
import { Table } from "../../../ui/Table";
import { AnalysisActionCard } from "../../AnalysisActionCard";

interface SimulationDetailTechnicalProps {
	details: SimulationAnalysis.SimulationItem[];
}

const formatEuro = (amount: number | string | undefined) => {
	const val = typeof amount === "string" ? parseFloat(amount) : amount;
	if (!val || Number.isNaN(val)) return "—";
	return new Intl.NumberFormat("fr-FR", {
		style: "currency",
		currency: "EUR",
		maximumFractionDigits: 0,
	}).format(val);
};

export function SimulationDetailTechnical({
	details,
}: SimulationDetailTechnicalProps) {
	if (details.length === 0) {
		return (
			<AnalysisActionCard title="Décomposition des postes techniques">
				<div className="p-10 text-center">
					<Typography variant="p" color="muted" italic>
						Aucun poste détaillé fourni.
					</Typography>
				</div>
			</AnalysisActionCard>
		);
	}

	return (
		<AnalysisActionCard title="Décomposition des postes techniques">
			<Table
				columns={[
					{
						key: "item",
						label: "Désignation / Quantité",
						align: "left",
						render: (item, row) => (
							<div className="space-y-1 py-1">
								<Typography variant="sm" bold className="leading-tight">
									{item || "—"}
								</Typography>
								<div className="flex flex-wrap items-center gap-x-2 gap-y-1">
									<Badge variant="primaryGlass">
										Qté: {row.quantite || "—"}
									</Badge>
									{row.remarque && (
										<Typography
											variant="sm"
											color="muted"
											className="max-w-[250px]"
										>
											• {row.remarque}
										</Typography>
									)}
								</div>
							</div>
						),
					},
					{
						key: "tempsEstime",
						label: "Main d'œuvre",
						align: "center",
						render: (temps, row) => (
							<div className="flex flex-col items-center">
								<Typography variant="sm" bold>
									{temps ? `${temps}h` : "—"}
								</Typography>
								{row.tauxHoraire && (
									<Typography variant="sm" color="muted">
										à {row.tauxHoraire}€/h
									</Typography>
								)}
							</div>
						),
					},
					{
						key: "fournitures",
						label: "Fournitures",
						align: "right",
						render: (val) => (
							<Typography variant="sm">{formatEuro(val)}</Typography>
						),
					},
					{
						key: "totalHt",
						label: "Total HT",
						align: "right",
						render: (val) => (
							<Typography variant="sm" bold color="primary">
								{formatEuro(val)}
							</Typography>
						),
					},
				]}
				data={details}
			/>
		</AnalysisActionCard>
	);
}
