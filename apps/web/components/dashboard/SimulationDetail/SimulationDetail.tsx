"use client";

import { AlertTriangle, TrendingDown, TrendingUp } from "lucide-react";
import { Callout } from "@/components/ui/Callout";
import { EmptyState } from "@/components/ui/EmptyState";
import { PrintLayout } from "@/components/ui/PrintLayout";
import { Typography } from "@/components/ui/Typography";
import { SimulationDetailAdvice } from "./components/SimulationDetailAdvice";
import { SimulationDetailFooter } from "./components/SimulationDetailFooter";
import { SimulationDetailHeader } from "./components/SimulationDetailHeader";
import { SimulationDetailMetrics } from "./components/SimulationDetailMetrics";
import { SimulationDetailScenarios } from "./components/SimulationDetailScenarios";
import { SimulationDetailTechnical } from "./components/SimulationDetailTechnical";
import type { SimulationProps } from "./SimulationDetail.types";

export function SimulationDetail({ analysis }: SimulationProps) {
	const { data, metadata } = analysis || {};

	const chiffrage = data?.chiffrage ?? {};
	const conseilsTechniques = data?.conseilsTechniques ?? [];
	const scenariosDecouverte = data?.scenariosDecouverte ?? [];
	const metreEstime = data?.metreEstime ?? {};
	const reliability = data?.fiabilite;

	const details = chiffrage.detailsGeneraux ?? [];

	if (!analysis?.data) {
		return (
			<EmptyState
				icon={AlertTriangle}
				title="Données de simulation indisponibles."
			/>
		);
	}

	return (
		<div className="max-w-6xl mx-auto space-y-6">
			<PrintLayout headerRight="Rapport Deviscope" className="space-y-6">
				<SimulationDetailHeader data={data} metadata={metadata} />

				<div className="grid grid-cols-3 gap-4">
					<Callout>
						<Typography bold>Estimation Probable</Typography>
						<Typography variant="h2" color="primary">
							{chiffrage.totalTtcProbable?.toLocaleString("fr-FR") ?? "—"} €
						</Typography>
						<Typography variant="xs" color="muted">
							TTC (incluant TVA estimée)
						</Typography>
					</Callout>

					<Callout>
						<Typography bold className="flex items-center gap-2">
							<TrendingDown className="text-success h-4 w-4" />
							Fourchette Basse
						</Typography>
						<Typography variant="h2">
							{chiffrage.fourchetteEstimation?.min?.toLocaleString("fr-FR") ??
								"—"}{" "}
							€
						</Typography>
					</Callout>

					<Callout>
						<Typography bold className="flex items-center gap-2">
							<TrendingUp className="text-destructive h-4 w-4" />
							Fourchette Haute
						</Typography>
						<Typography variant="h2">
							{chiffrage.fourchetteEstimation?.max?.toLocaleString("fr-FR") ??
								"—"}{" "}
							€
						</Typography>
					</Callout>
				</div>

				<SimulationDetailTechnical details={details} />

				<div className="flex justify-end">
					<Callout className="w-64 space-y-2">
						<div className="flex justify-between">
							<Typography color="muted">Total HT</Typography>
							<Typography bold>
								{chiffrage.totalHtProbable?.toLocaleString("fr-FR")} €
							</Typography>
						</div>
						{chiffrage.tva && (
							<div className="flex justify-between">
								<Typography color="muted" italic>
									TVA ({((chiffrage.tauxTva || 0) * 100).toFixed(1)}%)
								</Typography>
								<Typography color="primary" bold>
									+ {chiffrage.tva?.toLocaleString("fr-FR")} €
								</Typography>
							</div>
						)}
						<div className="border-t pt-2 flex justify-between items-baseline">
							<Typography bold>Total TTC</Typography>
							<Typography variant="h3" color="primary">
								{chiffrage.totalTtcProbable?.toLocaleString("fr-FR")} €
							</Typography>
						</div>
					</Callout>
				</div>

				<SimulationDetailScenarios scenarios={scenariosDecouverte} />

				<div className="grid grid-cols-2 gap-6">
					<SimulationDetailAdvice conseils={conseilsTechniques} />
					<SimulationDetailMetrics metrics={metreEstime} />
				</div>

				<SimulationDetailFooter reliability={reliability} />
			</PrintLayout>
		</div>
	);
}
