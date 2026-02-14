"use client";

import {
	AlertTriangle,
	Download,
	TrendingDown,
	TrendingUp,
} from "lucide-react";
import { useRef } from "react";
import { useReactToPrint } from "react-to-print";
import { Button } from "@/components/ui/Button";
import { Callout } from "@/components/ui/Callout";
import { Typography } from "@/components/ui/Typography";
import { SimulationDetailAdvice } from "./components/SimulationDetailAdvice";
import { SimulationDetailFooter } from "./components/SimulationDetailFooter";
import { SimulationDetailHeader } from "./components/SimulationDetailHeader";
import { SimulationDetailMetrics } from "./components/SimulationDetailMetrics";
import { SimulationDetailReport } from "./components/SimulationDetailReport";
import { SimulationDetailScenarios } from "./components/SimulationDetailScenarios";
import { SimulationDetailTechnical } from "./components/SimulationDetailTechnical";
import type { SimulationProps } from "./SimulationDetail.types";

export function SimulationDetail({ analysis }: SimulationProps) {
	const printRef = useRef<HTMLDivElement>(null);

	const { data, metadata } = analysis || {};

	const chiffrage = data?.chiffrage ?? {};
	const conseilsTechniques = data?.conseilsTechniques ?? [];
	const scenariosDecouverte = data?.scenariosDecouverte ?? [];
	const metreEstime = data?.metreEstime ?? {};
	const reliability = data?.fiabilite;

	const details = chiffrage.detailsGeneraux ?? [];

	const handlePrint = useReactToPrint({
		documentTitle: `Simulation_${analysis?.id || "expertise"}`,
	});

	if (!analysis?.data) {
		return (
			<div className="p-6 text-center text-slate-400">
				<AlertTriangle className="h-8 w-8 mx-auto mb-2 text-amber-500" />
				Données de simulation indisponibles.
			</div>
		);
	}

	return (
		<div ref={printRef} className="max-w-6xl mx-auto space-y-6 ">
			<SimulationDetailHeader data={data} metadata={metadata} />

			<div className="grid grid-cols-1 md:grid-cols-3 gap-4 page-break-inside-avoid">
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
						<TrendingDown className="text-emerald-600 h-4 w-4" />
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
						<TrendingUp className="text-red-500 h-4 w-4" />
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

			<div className="flex justify-end page-break-inside-avoid">
				<div className="w-full md:w-64 space-y-2 bg-white p-4 rounded-[var(--radius)] border border-slate-200 shadow-sm">
					<div className="flex justify-between text-sm">
						<span className="text-slate-400">Total HT</span>
						<span className="font-medium">
							{chiffrage.totalHtProbable?.toLocaleString("fr-FR")} €
						</span>
					</div>
					<div className="flex justify-between text-sm text-primary">
						<span className="text-slate-400 italic">TVA estimée</span>
						<span>+ {chiffrage.tva?.toLocaleString("fr-FR")} €</span>
					</div>
					<div className="border-t pt-2 flex justify-between items-baseline">
						<span className="text-sm font-bold">Total TTC</span>
						<span className="text-xl font-black text-primary">
							{chiffrage.totalTtcProbable?.toLocaleString("fr-FR")} €
						</span>
					</div>
				</div>
			</div>

			<SimulationDetailScenarios scenarios={scenariosDecouverte} />

			<div className="grid grid-cols-1 lg:grid-cols-2 gap-6 page-break-inside-avoid">
				<SimulationDetailAdvice conseils={conseilsTechniques} />
				<SimulationDetailMetrics metrics={metreEstime} />
			</div>

			<SimulationDetailReport data={data} />

			<SimulationDetailFooter reliability={reliability} />

			<div className="flex justify-center gap-4 py-4 border-tprint:hidden">
				<Button
					leftIcon={Download}
					variant="outline"
					onClick={() => {
						if (printRef.current) {
							handlePrint(() => printRef.current);
						}
					}}
				>
					Télécharger le rapport PDF
				</Button>
			</div>
		</div>
	);
}
