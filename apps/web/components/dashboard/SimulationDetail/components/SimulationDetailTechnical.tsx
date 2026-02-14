"use client";

import { BarChart3 } from "lucide-react";
import { Typography } from "@/components/ui/Typography";
import { Table } from "../../../ui/Table";
import { AnalysisActionCard } from "../../AnalysisActionCard";
import type { SimulationItem } from "../SimulationDetail.types";

interface SimulationDetailTechnicalProps {
	details: SimulationItem[];
}

export function SimulationDetailTechnical({
	details,
}: SimulationDetailTechnicalProps) {
	if (details.length === 0) {
		return (
			<AnalysisActionCard
				title="Décomposition des postes techniques"
				icon={BarChart3}
				variant="neutral"
			>
				<div className="p-10 text-center">
					<Typography variant="p" color="muted" italic>
						Aucun poste détaillé fourni.
					</Typography>
				</div>
			</AnalysisActionCard>
		);
	}

	return (
		<AnalysisActionCard
			title="Décomposition des postes techniques"
			icon={BarChart3}
			variant="neutral"
		>
			<Table
				columns={[
					{
						key: "item",
						label: "Désignation / Quantité",
						align: "left",
						render: (item, row) => (
							<div className="space-y-1">
								<Typography variant="xs" bold>
									{item || "—"}
								</Typography>
								<div className="flex items-center gap-2">
									<span className="bg-slate-100 px-1.5 py-0.5 rounded-[var(--radius)] text-[10px] italic">
										Qté: {row.quantite || "—"}
									</span>
									{row.remarque && (
										<Typography
											variant="xs"
											color="muted"
											className="truncate max-w-[200px]"
										>
											{row.remarque}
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
								<Typography variant="xs" bold className="uppercase">
									{temps || "—"}
								</Typography>
								{row.tauxHoraire && (
									<Typography
										variant="xs"
										color="muted"
										italic
										className="font-mono"
									>
										{row.tauxHoraire}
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
							<Typography variant="xs" bold>
								{val || "—"}
							</Typography>
						),
					},
					{
						key: "totalHt",
						label: "Total HT",
						align: "right",
						render: (val) => (
							<Typography variant="p" bold color="primary">
								{val || "—"}
							</Typography>
						),
					},
				]}
				data={details}
			/>
		</AnalysisActionCard>
	);
}
