import type { ComparisonAnalysis, ProjectAnalysis } from "@deviscope/shared";
import { AlertTriangle } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
import { PrintLayout } from "@/components/ui/PrintLayout";
import { AnalysisFeedback } from "../AnalysisFeedback";
import { ComparisonDetailAlerts } from "./components/ComparisonDetailAlerts";
import { ComparisonDetailHeader } from "./components/ComparisonDetailHeader";
import { ComparisonDetailNextSteps } from "./components/ComparisonDetailNextSteps";
import { ComparisonDetailPodium } from "./components/ComparisonDetailPodium";
import { ComparisonDetailRecommendation } from "./components/ComparisonDetailRecommendation";
import { ComparisonDetailSynthesis } from "./components/ComparisonDetailSynthesis";
import { ComparisonDetailTable } from "./components/ComparisonDetailTable";

interface ComparisonDetailProps {
	analysis: ProjectAnalysis<ComparisonAnalysis.Data>;
}

export function ComparisonDetail({ analysis }: ComparisonDetailProps) {
	const data = analysis?.data ?? {};
	const classementFinal = data.classementFinal ?? [];
	const alertesCritiques = data.alertesCritiques ?? [];
	const analyseParDevis = data.analyseParDevis ?? [];
	const tableauComparatif = data.tableauComparatif ?? [];
	const recommandationFinale = data.recommandationFinale;

	const colonnesDevis = tableauComparatif?.[0]
		? Object.keys(tableauComparatif[0]).filter(
				(k) => !["poste", "ecartMax", "alerte"].includes(k),
			)
		: [];

	if (!analysis?.data) {
		return (
			<EmptyState
				icon={AlertTriangle}
				title="Aucune donnée de comparaison disponible"
				description="Veuillez analyser au moins 2 devis pour effectuer une comparaison."
			/>
		);
	}

	return (
		<div className="max-w-6xl mx-auto">
			<PrintLayout headerRight="Rapport Deviscope">
				<ComparisonDetailHeader
					classementFinal={classementFinal}
					analyseParDevis={analyseParDevis}
					createdAt={analysis.createdAt}
				/>
				<div className="p-6 space-y-6">
					<ComparisonDetailSynthesis
						syntheseExecutive={data.syntheseExecutive}
					/>
					<ComparisonDetailAlerts alertesCritiques={alertesCritiques} />
					<ComparisonDetailRecommendation
						recommandationFinale={recommandationFinale}
					/>
					<ComparisonDetailPodium
						classementFinal={classementFinal}
						analyseParDevis={analyseParDevis}
					/>
					<ComparisonDetailTable
						tableauComparatif={tableauComparatif}
						colonnesDevis={colonnesDevis}
					/>
					{data.nextSteps && (
						<ComparisonDetailNextSteps nextSteps={data.nextSteps} />
					)}
				</div>
			</PrintLayout>
			<AnalysisFeedback
				type="comparison"
				analysisId={analysis.id}
				initialRating={analysis.feedbackRating ?? null}
			/>
		</div>
	);
}
