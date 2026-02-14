"use client";

import { safe } from "@deviscope/shared";
import { FileText } from "lucide-react";
import { Typography } from "@/components/ui/Typography";
import { Table } from "../../../ui/Table";
import { AnalysisActionCard } from "../../AnalysisActionCard";
import type { RawExtraction } from "../QuoteAnalysisDetail.types";

export interface QuoteAnalysisDetailPostesProps {
	rawExtraction: RawExtraction;
}

export function QuoteAnalysisDetailPostes({
	rawExtraction,
}: QuoteAnalysisDetailPostesProps) {
	const postes = rawExtraction.postes ?? [];
	if (postes.length === 0) return null;

	return (
		<AnalysisActionCard
			title={`Détail des postes (${postes.length})`}
			icon={FileText}
		>
			<Table
				columns={[
					{
						key: "label",
						label: "Désignation",
						align: "left",
						render: (val) => (
							<Typography variant="xs">
								{val || "—"}
							</Typography>
						),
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
							<Typography variant="xs" color="muted" className="font-mono">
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
