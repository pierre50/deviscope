"use client";

import { BarChart3, Box, Info, Layers, Ruler } from "lucide-react";
import { AnalysisActionCard } from "../../AnalysisActionCard";
import type { EstimatedMeasurements } from "../SimulationDetail.types";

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
			icon={<BarChart3 className="h-5 w-5 text-slate-400" />}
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
				<div className="pt-4 border-t border-slate-50 flex items-start gap-2">
					<Info className="h-3.5 w-3.5 text-slate-300 shrink-0 mt-0.5" />
					<p className="text-[10px] text-slate-400 leading-relaxed font-medium">
						Mesures estimées par analyse sémantique et visuelle. Précision
						indicative (±15%).{" "}
						<span className="text-slate-500 font-bold uppercase tracking-tighter ml-1">
							Vérification sur site requise.
						</span>
					</p>
				</div>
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
				<Icon className="h-3.5 w-3.5 text-primary" />
				<span className="text-[10px] uppercase text-slate-400 font-black tracking-widest">
					{label}
				</span>
			</div>
			<div className="flex items-baseline gap-1">
				<span className="text-2xl font-black text-slate-900 tracking-tighter">
					{value}
				</span>
				<span className="text-xs font-bold text-slate-400 uppercase">
					{unit}
				</span>
			</div>
		</div>
	);
}
