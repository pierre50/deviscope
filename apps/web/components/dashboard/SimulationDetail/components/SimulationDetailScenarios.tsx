"use client";

import { AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Typography } from "@/components/ui/Typography";
import { Table } from "../../../ui/Table";
import { AnalysisActionCard } from "../../AnalysisActionCard";
import type { RiskScenario } from "../SimulationDetail.types";

interface SimulationDetailScenariosProps {
	scenarios: RiskScenario[];
}

export function SimulationDetailScenarios({
	scenarios,
}: SimulationDetailScenariosProps) {
	if (!scenarios || scenarios.length === 0) return null;

	const getProbabilityVariant = (val: string) => {
		switch (val?.toLowerCase()) {
			case "élevée":
				return "destructiveGlass";
			case "moyenne":
				return "secondary";
			case "faible":
				return "successGlass";
			default:
				return "secondary";
		}
	};

	return (
		<AnalysisActionCard
			title="Aléas et Scénarios de découverte"
			icon={AlertTriangle}
			variant="amber"
			footer={
				<Typography variant="xs" color="muted" italic>
					* Estimations basées sur les points critiques habituels du métier.
				</Typography>
			}
		>
			<Table
				columns={[
					{
						key: "probabilite",
						label: "Probabilité",
						align: "left",
						render: (val) => (
							<Badge variant={getProbabilityVariant(val)}>{val || "—"}</Badge>
						),
					},
					{
						key: "risque",
						label: "Risque & Cause",
						align: "left",
						render: (risque, row) => (
							<div className="flex flex-col gap-0.5">
								<Typography variant="p" bold>
									{risque || "—"}
								</Typography>
								<Typography variant="xs" color="muted" italic>
									{row.causeProbable || "Facteur technique imprévu"}
								</Typography>
							</div>
						),
					},
					{
						key: "impact",
						label: "Impact",
						align: "right",
						render: (impact, row) => (
							<Typography variant="p" bold>
								{row.impactBudgetaire || impact || "—"}
							</Typography>
						),
					},
				]}
				data={scenarios}
			/>
		</AnalysisActionCard>
	);
}
