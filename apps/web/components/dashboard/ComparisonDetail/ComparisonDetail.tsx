"use client";

import {
	AlertTriangle,
	Award,
	FileText,
	ListChecks,
	ShieldAlert,
	ShieldCheck,
	TrendingUp,
} from "lucide-react";
import { CircularGauge } from "../../ui/CircularGauge";
import { StatusBadge } from "../../ui/StatusBadge";
import { ComparisonDetailAlerts } from "./components/ComparisonDetailAlerts";
import { ComparisonDetailAnalysePerDevis } from "./components/ComparisonDetailAnalysePerDevis";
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
	const topDevis = classementFinal[0];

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
		<div className="max-w-6xl mx-auto space-y-8 pb-12">
			{/* 1. HEADER & CONTEXTE */}
			<ComparisonDetailHeader
				classementFinal={classementFinal}
				analyseParDevis={analyseParDevis}
			/>
			{/* 2. LA VISION IA (Le "Résumé pour le patron") */}
			<ComparisonDetailSynthesis syntheseExecutive={data.syntheseExecutive} />
			{/* 3. POINTS DE VIGILANCE (Priorité sécurité/audit) */}
			<ComparisonDetailAlerts alertesCritiques={alertesCritiques} />
			{/* 4. LE VERDICT FINAL (Réponse à la question "Lequel choisir ?") */}
			<ComparisonDetailRecommendation
				recommandationFinale={recommandationFinale}
			/>
			{/* 5. LE CLASSEMENT (Pour voir les alternatives proches) */}
			<ComparisonDetailPodium classementFinal={classementFinal} />
			{/* 6. LES PREUVES PAR DEVIS (Détails des points forts/faibles) */}
			<ComparisonDetailAnalysePerDevis
				analyseParDevis={analyseParDevis}
				classementFinal={classementFinal}
			/>
			{/* 7. LES CHIFFRES (Le détail technique et financier) */}
			<ComparisonDetailTable
				tableauComparatif={tableauComparatif}
				colonnesDevis={colonnesDevis}
			/>
			{/* 8. L'ACTION (Comment on avance) */}
			{data.nextSteps && (
				<ComparisonDetailNextSteps nextSteps={data.nextSteps} />
			)}
		</div>
	);
}
