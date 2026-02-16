"use client";

import {
	BarChart3,
	Box,
	HelpCircle,
	Info,
	Layers,
	Ruler,
	Square,
} from "lucide-react";
import { Callout } from "@/components/ui/Callout";
import { Typography } from "@/components/ui/Typography";
import { AnalysisActionCard } from "../../AnalysisActionCard";

// On définit l'interface pour un item du tableau
interface MetreItem {
	label: string;
	valeur: string;
	precision?: string | null;
	description?: string;
}

interface EstimatedMeasurements {
	items?: MetreItem[];
	remarque?: string;
}

// 2. Les props du composant reçoivent cet objet
interface SimulationDetailMetricsProps {
	metrics: EstimatedMeasurements;
}

export function SimulationDetailMetrics({
	metrics,
}: SimulationDetailMetricsProps) {
	if (!metrics.items || metrics.items.length === 0) return null;

	const { items } = metrics;
	return (
		<AnalysisActionCard title="Métrés estimatifs (IA)" icon={BarChart3}>
			<div className="space-y-6">
				<div className="grid grid-cols-2 gap-4 md:gap-6">
					{items.map((item, index) => (
						<MetricBox
							key={index}
							label={item.label}
							value={item.valeur}
							precision={item.precision}
							description={item.description}
						/>
					))}
				</div>

				<div className="space-y-3">
					<Callout variant="muted">
						<Typography>
							Précision indicative.{" "}
							<span className="font-semibold">
								Vérification sur site requise.
							</span>
						</Typography>
					</Callout>
				</div>
			</div>
		</AnalysisActionCard>
	);
}

function MetricBox({
	label,
	value,
	precision,
	description,
}: {
	label: string;
	value: string;
	precision?: string | null;
	description?: string;
}) {
	const getIcon = (label: string) => {
		const l = label.toLowerCase();
		if (l.includes("sol")) return Layers;
		if (l.includes("mur") || l.includes("ouverture")) return Square;
		if (l.includes("plinthe") || l.includes("linéaire")) return Ruler;
		if (l.includes("déchet") || l.includes("volume")) return Box;
		return HelpCircle;
	};

	const Icon = getIcon(label);

	return (
		<div className="flex flex-col group cursor-help" title={description}>
			<div className="flex items-center gap-1.5 mb-2">
				<Icon className="h-3.5 w-3.5 text-muted-foreground" />
				<Typography variant="xs" color="muted">
					{label}
				</Typography>
			</div>
			<div className="flex flex-col">
				<div className="flex items-baseline gap-1">
					<Typography variant="h3">{value.split(" ")[0]}</Typography>
					<Typography variant="xs" color="muted">
						{value.split(" ")[1] || ""}
					</Typography>
				</div>
				{precision && (
					<Typography variant="xs" className="text-[10px] text-slate-400">
						{precision}
					</Typography>
				)}
			</div>
		</div>
	);
}
