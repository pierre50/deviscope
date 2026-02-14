"use client";

import { BarChart3 } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Typography } from "@/components/ui/Typography";
import { Table } from "../../../ui/Table";
import { AnalysisActionCard } from "../../AnalysisActionCard";
import type { ComparisonRow } from "../ComparisonDetail.types";

interface ComparisonDetailTableProps {
	tableauComparatif: ComparisonRow[];
	colonnesDevis: string[];
}

export function ComparisonDetailTable({
	tableauComparatif,
	colonnesDevis,
}: ComparisonDetailTableProps) {
	if (!tableauComparatif.length) return null;

	// Construire les colonnes dynamiquement
	const columns = [
		{
			key: "poste",
			label: "Poste",
			align: "left" as const,
			render: (val: string) => (
				<Typography variant="xs">
					{val}
				</Typography>
			),
		},
		...colonnesDevis.map((col) => ({
			key: col,
			label: col,
			align: "center" as const,
			render: (val: any) => (
				<Typography variant="p">
					{val ? val.toLocaleString("fr-FR") : "—"}
				</Typography>
			),
		})),
		{
			key: "ecart",
			label: "Écart",
			align: "right" as const,
			render: (val: string, row: ComparisonRow) => (
				<div className="flex flex-col items-end gap-1">
					<Typography
						variant="xs"
						bold
						color={row.alerte ? "error" : "default"}
					>
						{row.ecartMax || "—"}
					</Typography>
				</div>
			),
		},
	];

	return (
		<AnalysisActionCard
			title="Tableau comparatif détaillé"
			icon={BarChart3}
			footer={
				<Typography variant="xs" color="muted" italic className="flex-1 text-center">
					Les montants sont exprimés en Euros HT. Les écarts sont calculés par
					rapport à la moyenne du marché.
				</Typography>
			}
		>
			<Table columns={columns} data={tableauComparatif} />
		</AnalysisActionCard>
	);
}
