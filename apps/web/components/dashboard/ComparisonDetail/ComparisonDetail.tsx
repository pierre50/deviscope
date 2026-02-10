"use client";

import { AlertTriangle } from "lucide-react";
import { ComparisonDetailAlerts } from "./components/ComparisonDetailAlerts";
import { ComparisonDetailHeader } from "./components/ComparisonDetailHeader";
import { ComparisonDetailNextSteps } from "./components/ComparisonDetailNextSteps";
import { ComparisonDetailPodium } from "./components/ComparisonDetailPodium";
import { ComparisonDetailRecommendation } from "./components/ComparisonDetailRecommendation";
import { ComparisonDetailSynthesis } from "./components/ComparisonDetailSynthesis";
import { ComparisonDetailTable } from "./components/ComparisonDetailTable";

type AnalysisComparisonData = {
	syntheseExecutive?: string;
	nextSteps?: string[];
	classementFinal?: Array<{
		rang: number;
		note: number;
		devis: string;
		justification: string;
	}>;
	alertesCritiques?: Array<{
		type: string;
		gravite: string;
		description: string;
		devisConcerne: string;
		montantImpacte?: string;
		recommandation?: string;
	}>;
	analyseParDevis?: Array<{
		devisId: string;
		entreprise?: string;
		totalHt: number;
		totalTtc: number;
		noteGlobale: number;
		conformite?: {
			delais?: boolean;
			garanties?: boolean;
			assurances?: boolean;
			mentionsLegales?: boolean;
		};
		pointsForts?: string[];
		pointsFaibles?: string[];
	}>;
	tableauComparatif?: Array<{
		poste: string;
		[key: string]: any;
		ecartMax?: string;
		alerte?: string;
	}>;
	recommandationFinale?: {
		devisRecommande?: string;
		raisons?: string[];
		conditions?: string[];
		alternatives?: string;
	};
};
interface ComparisonDetailProps {
	analysis?: {
		data?: AnalysisComparisonData;
	};
}

export function ComparisonDetail({ analysis }: ComparisonDetailProps) {
	const data = (analysis?.data ?? {}) as AnalysisComparisonData;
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
			<div className="max-w-4xl mx-auto p-12 text-center text-slate-500">
				<AlertTriangle className="mx-auto mb-4 h-10 w-10 text-amber-500" />
				<p className="font-semibold text-lg">
					Aucune donnée de comparaison disponible
				</p>
				<p className="text-sm mt-2">
					Veuillez analyser au moins 2 devis pour effectuer une comparaison.
				</p>
			</div>
		);
	}

	return (
		<div className="max-w-6xl mx-auto space-y-6 ">
			<ComparisonDetailHeader
				classementFinal={classementFinal}
				analyseParDevis={analyseParDevis}
			/>
			<ComparisonDetailSynthesis syntheseExecutive={data.syntheseExecutive} />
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
	);
}
