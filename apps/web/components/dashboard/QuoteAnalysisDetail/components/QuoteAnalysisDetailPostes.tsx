"use client";

import type { QuoteAnalysis } from "@deviscope/shared";
import { safe } from "@deviscope/shared";
import { Typography } from "@/components/ui/Typography";
import { Table } from "../../../ui/Table";
import { AnalysisActionCard } from "../../AnalysisActionCard";

export interface QuoteAnalysisDetailPostesProps {
	rawExtraction: QuoteAnalysis.RawExtraction;
}

export function QuoteAnalysisDetailPostes({
	rawExtraction,
}: QuoteAnalysisDetailPostesProps) {
	const postes = rawExtraction.postes ?? [];
	if (postes.length === 0) return null;

	return (
		<AnalysisActionCard title={`Détail des postes (${postes.length})`}>
			<Table
				columns={[
					{
						key: "label",
						label: "Désignation",
						align: "left",
						render: (val) => <Typography variant="sm">{val || "—"}</Typography>,
					},
					{
						key: "quantite",
						label: "Qté",
						align: "center",
						render: (val) => (
							<Typography variant="p" color="muted" italic>
								{safe(val, 0)}
							</Typography>
						),
					},
					{
						key: "prixUnitaireHt",
						label: "P.U. HT",
						align: "right",
						render: (val) => (
							<Typography variant="sm" color="muted" className="font-mono">
								{safe(val, 0).toLocaleString("fr-FR")} €
							</Typography>
						),
					},
					{
						key: "totalTtc",
						label: "Total TTC",
						align: "right",
						render: (val) => (
							<Typography variant="p" bold>
								{safe(val, 0).toLocaleString("fr-FR")} €
							</Typography>
						),
					},
				]}
				data={postes}
			/>
		</AnalysisActionCard>
	);
}
