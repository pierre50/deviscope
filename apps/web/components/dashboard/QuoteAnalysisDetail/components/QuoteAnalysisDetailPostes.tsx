import type { QuoteAnalysis } from "@deviscope/shared";
import { safe } from "@deviscope/shared";
import { Badge } from "@/components/ui/Badge";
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

	const nbAlertes = postes.filter((p) => p.estVague || p.estPhantom).length;

	return (
		<AnalysisActionCard
			title={`Détail des postes (${postes.length})${nbAlertes > 0 ? ` — ${nbAlertes} alerte${nbAlertes > 1 ? "s" : ""}` : ""}`}
		>
			<Table
				columns={[
					{
						key: "label",
						label: "Désignation",
						align: "left",
						render: (val, row) => (
							<div className="flex flex-col gap-1">
								<Typography variant="sm">{val || "—"}</Typography>
								<div className="flex gap-1.5">
									{row.estVague && (
										<Badge variant="glass" className="text-xs">
											Poste vague
										</Badge>
									)}
									{row.estPhantom && (
										<Badge variant="destructiveGlass" className="text-xs">
											Prix incohérent
										</Badge>
									)}
								</div>
							</div>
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
