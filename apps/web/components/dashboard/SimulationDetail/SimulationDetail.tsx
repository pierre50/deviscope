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
			<div className="p-6 text-center text-slate-500">
				<AlertTriangle className="h-8 w-8 mx-auto mb-2 text-amber-500" />
				Données de simulation indisponibles.
			</div>
		);
	}

	return (
		<div ref={printRef} className="max-w-6xl mx-auto space-y-6 ">
			<SimulationDetailHeader data={data} metadata={metadata} />

			{/* TOTALS GRID */}
			<div className="grid grid-cols-1 md:grid-cols-3 gap-4 page-break-inside-avoid">
				<div className="bg-white rounded-[var(--radius)] p-6 shadow-sm border-b-4 border-primary">
					<p className="text-xs font-bold text-slate-400 uppercase mb-1">
						Estimation Probable
					</p>
					<p className="text-3xl font-black text-slate-800">
						{chiffrage.totalTtcProbable?.toLocaleString("fr-FR") ?? "—"} €
					</p>
					<p className="text-xs text-slate-500 mt-1">
						TTC (incluant TVA estimée)
					</p>
				</div>

				<div className="bg-white rounded-[var(--radius)] p-6 shadow-sm border-b-4 border-emerald-400">
					<div className="flex items-center gap-2 text-emerald-600 mb-1">
						<TrendingDown className="h-4 w-4" />
						<span className="text-xs font-bold uppercase">
							Fourchette Basse
						</span>
					</div>
					<p className="text-2xl font-black text-slate-800">
						{chiffrage.fourchetteEstimation?.min?.toLocaleString("fr-FR") ??
							"—"}{" "}
						€
					</p>
				</div>

				<div className="bg-white rounded-[var(--radius)] p-6 shadow-sm border-b-4 border-rose-400">
					<div className="flex items-center gap-2 text-rose-600 mb-1">
						<TrendingUp className="h-4 w-4" />
						<span className="text-xs font-bold uppercase">
							Fourchette Haute
						</span>
					</div>
					<p className="text-2xl font-black text-slate-800">
						{chiffrage.fourchetteEstimation?.max?.toLocaleString("fr-FR") ??
							"—"}{" "}
						€
					</p>
				</div>
			</div>

			<SimulationDetailTechnical details={details} />

			{/* RÉCAPITULATIF FINANCIER */}
			<div className="flex justify-end page-break-inside-avoid">
				<div className="w-full md:w-64 space-y-2 bg-white p-4 rounded-[var(--radius)] border border-slate-200 shadow-sm">
					<div className="flex justify-between text-sm">
						<span className="text-slate-500">Total HT</span>
						<span className="font-medium">
							{chiffrage.totalHtProbable?.toLocaleString("fr-FR")} €
						</span>
					</div>
					<div className="flex justify-between text-sm text-primary">
						<span className="text-slate-500 italic">TVA estimée</span>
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

			{/* CONSEILS + MÉTRÉS */}
			<div className="grid grid-cols-1 lg:grid-cols-2 gap-6 page-break-inside-avoid">
				<SimulationDetailAdvice conseils={conseilsTechniques} />
				<SimulationDetailMetrics metrics={metreEstime} />
			</div>

			<SimulationDetailReport data={data} />

			<SimulationDetailFooter reliability={reliability} />

			{/* ACTIONS */}
			<div className="flex justify-center gap-4 py-4 border-tprint:hidden">
				<Button
					variant="outline"
					onClick={() => {
						if (printRef.current) {
							handlePrint(() => printRef.current);
						}
					}}
				>
					<Download className="h-4 w-4 mr-2" />
					Télécharger le rapport PDF
				</Button>
			</div>
		</div>
	);
}
