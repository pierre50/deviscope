import type { ComparisonAnalysis } from "@deviscope/shared";
import { Typography } from "@/components/ui/Typography";
import { Table } from "../../../ui/Table";
import { AnalysisActionCard } from "../../AnalysisActionCard";

interface ComparisonDetailTableProps {
	tableauComparatif: ComparisonAnalysis.ComparisonRow[];
	colonnesDevis: string[];
}

export function ComparisonDetailTable({
	tableauComparatif,
	colonnesDevis,
}: ComparisonDetailTableProps) {
	if (!tableauComparatif.length) return null;

	const columns = [
		{
			key: "poste",
			label: "Poste",
			align: "left" as const,
			render: (val: unknown) => (
				<Typography variant="sm">{val as string}</Typography>
			),
		},
		...colonnesDevis.map((col) => ({
			key: col,
			label: col,
			align: "center" as const,
			render: (val: unknown) => (
				<Typography variant="p">
					{typeof val === "number" ? val.toLocaleString("fr-FR") : "\u2014"}
				</Typography>
			),
		})),
		{
			key: "ecart",
			label: "Écart",
			align: "right" as const,
			render: (_val: unknown, row?: Record<string, unknown>) => {
				const r = row as ComparisonAnalysis.ComparisonRow | undefined;
				return (
					<div className="flex flex-col items-end gap-1">
						<Typography
							variant="sm"
							bold
							color={r?.alerte ? "error" : "default"}
						>
							{r?.ecartMax || "\u2014"}
						</Typography>
					</div>
				);
			},
		},
	];

	return (
		<AnalysisActionCard
			title="Tableau comparatif détaillé"
			footer={
				<Typography
					variant="sm"
					color="muted"
					italic
					className="flex-1 text-center"
				>
					Les montants sont exprimés en Euros HT. Les écarts sont calculés par
					rapport à la moyenne du marché.
				</Typography>
			}
		>
			<Table columns={columns} data={tableauComparatif} />
		</AnalysisActionCard>
	);
}
