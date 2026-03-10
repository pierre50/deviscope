import type { ProjectAnalysis, SimulationAnalysis } from "@deviscope/shared";
import { AlertTriangle } from "lucide-react";
import { Callout } from "@/components/ui/Callout";
import { EmptyState } from "@/components/ui/EmptyState";
import { PrintLayout } from "@/components/ui/PrintLayout";
import { Typography } from "@/components/ui/Typography";
import { AnalysisDocuments } from "../AnalysisDocuments";
import { AnalysisFeedback } from "../AnalysisFeedback";
import { SimulationDetailAdvice } from "./components/SimulationDetailAdvice";
import { SimulationDetailAides } from "./components/SimulationDetailAides";
import { SimulationDetailCost } from "./components/SimulationDetailCost";
import { SimulationDetailFooter } from "./components/SimulationDetailFooter";
import { SimulationDetailHeader } from "./components/SimulationDetailHeader";
import { SimulationDetailMetrics } from "./components/SimulationDetailMetrics";
import { SimulationDetailScenarios } from "./components/SimulationDetailScenarios";
import { SimulationDetailTechnical } from "./components/SimulationDetailTechnical";

interface SimulationDetailProps {
	analysis: ProjectAnalysis<SimulationAnalysis.Data>;
}

export function SimulationDetail({ analysis }: SimulationDetailProps) {
	const { data } = analysis || {};

	const chiffrage = data?.chiffrage ?? {};
	const conseilsTechniques = data?.conseilsTechniques ?? [];
	const scenariosDecouverte = data?.scenariosDecouverte ?? [];
	const metreEstime = data?.metreEstime ?? { items: [] };
	const reliability = data?.fiabilite;
	const entete = data?.entete;
	const aidesFinancieres = data?.aidesFinancieres;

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
		<div className="max-w-6xl mx-auto">
			<PrintLayout headerRight="Rapport Deviscope">
				<SimulationDetailHeader
					entete={entete}
					createdAt={analysis.createdAt}
				/>
				<div className="p-6 space-y-6">
					<SimulationDetailCost chiffrage={chiffrage} />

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

					<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
						<SimulationDetailAdvice conseils={conseilsTechniques} />
						<SimulationDetailMetrics metrics={metreEstime} />
					</div>

					{!!aidesFinancieres?.length && (
						<SimulationDetailAides aidesFinancieres={aidesFinancieres} />
					)}
					<SimulationDetailFooter reliability={reliability} />
				</div>
			</PrintLayout>

			<AnalysisFeedback
				type="simulation"
				analysisId={analysis.id}
				initialRating={analysis.feedbackRating ?? null}
			/>

			{analysis?.groupId && <AnalysisDocuments groupId={analysis.groupId} />}
		</div>
	);
}
