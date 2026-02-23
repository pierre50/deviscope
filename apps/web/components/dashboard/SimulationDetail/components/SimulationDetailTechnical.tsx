"use client";

import { Badge } from "@/components/ui/Badge";
import { Typography } from "@/components/ui/Typography";
import { Table } from "../../../ui/Table";
import { AnalysisActionCard } from "../../AnalysisActionCard";
import type { SimulationItem } from "../SimulationDetail.types";

interface SimulationDetailTechnicalProps {
	details: SimulationItem[];
}

// Helper pour le formatage monétaire propre
const formatEuro = (amount: number | string) => {
	const val = typeof amount === "string" ? parseFloat(amount) : amount;
	if (!val || isNaN(val)) return "—";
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
								<Typography variant="xs" bold className="leading-tight">
									{item || "—"}
								</Typography>
								<div className="flex flex-wrap items-center gap-x-2 gap-y-1">
									<Badge variant="primaryGlass">
										Qté: {row.quantite || "—"}
									</Badge>
									{row.remarque && (
										<Typography
											variant="xs"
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
								<Typography variant="xs" bold>
									{temps ? `${temps}h` : "—"}
								</Typography>
								{row.tauxHoraire && (
									<Typography variant="xs" color="muted">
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
							<Typography variant="xs">{formatEuro(val)}</Typography>
						),
					},
					{
						key: "totalHt",
						label: "Total HT",
						align: "right",
						render: (val) => (
							<Typography variant="xs" bold color="primary">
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
