"use client";

import { BarChart3, Box, Info, Layers, Ruler } from "lucide-react";
import { Callout } from "@/components/ui/Callout";
import { AnalysisActionCard } from "../../AnalysisActionCard";
import type { EstimatedMeasurements } from "../SimulationDetail.types";
import { Typography } from "@/components/ui/Typography";

interface SimulationDetailMetricsProps {
	metrics: EstimatedMeasurements;
}

export function SimulationDetailMetrics({
	metrics,
}: SimulationDetailMetricsProps) {
	const hasData = metrics.surfaceM2 || metrics.lineaireMl || metrics.volumeM3;

	if (!hasData) return null;

	return (
		<AnalysisActionCard
			title="Métrés estimatifs (IA)"
			icon={BarChart3}
			variant="neutral"
		>
			<div className="space-y-6">
				{/* Grille des mesures sans fond sombre */}
				<div className="grid grid-cols-2 md:grid-cols-3 gap-6">
					<MetricBox
						label="Surface"
						value={metrics.surfaceM2}
						unit="m²"
						icon={Layers}
					/>
					<MetricBox
						label="Linéaire"
						value={metrics.lineaireMl}
						unit="ml"
						icon={Ruler}
					/>
					<MetricBox
						label="Volume"
						value={metrics.volumeM3}
						unit="m³"
						icon={Box}
					/>
				</div>

				{/* Note d'info plus discrète en bas */}
				<Callout variant="muted">
					<Typography>
						Mesures estimées par analyse sémantique et visuelle. Précision
						indicative (±15%).{" "}
						<span className="font-semibold">
							Vérification sur site requise.
						</span>
					</Typography>
				</Callout>
			</div>
		</AnalysisActionCard>
	);
}

function MetricBox({
	label,
	value,
	unit,
	icon: Icon,
}: {
	label: string;
	value?: string;
	unit: string;
	icon: any;
}) {
	if (!value) return null;
	return (
		<div className="flex flex-col">
			<div className="flex items-center gap-1.5 mb-2">
				<Icon className="h-3.5 w-3.5 text-slate-400" />
				<Typography variant="xs" color="muted">
					{label}
				</Typography>
			</div>
			<div className="flex items-baseline gap-1">
				<Typography variant="h2">
					{value}
				</Typography>
				<Typography variant="xs" color="muted">
					{unit}
				</Typography>
			</div>
		</div>
	);
}
