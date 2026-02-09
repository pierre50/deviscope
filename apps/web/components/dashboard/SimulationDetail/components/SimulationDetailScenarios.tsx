"use client";

import { AlertTriangle, Zap } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { AnalysisActionCard } from "../../AnalysisActionCard";
import { AnalysisTableTemplate } from "../../AnalysisTableTemplate"; // Ton template
import type { RiskScenario } from "../SimulationDetail.types";

interface SimulationDetailScenariosProps {
	scenarios: RiskScenario[];
}

export function SimulationDetailScenarios({
	scenarios,
}: SimulationDetailScenariosProps) {
	if (!scenarios || scenarios.length === 0) return null;

	const headers = ["Probabilité", "Risque & Cause", "Impact"];

	const rows = scenarios.map((s, i) => (
		<tr key={i} className="group hover:bg-slate-50/30 transition-colors">
			<td className="p-4 pl-10">
				{/* On garde le badge car il définit le niveau de risque */}
				<Badge variant="warningGlass" size="xs">
					{s.probabilite || "—"}
				</Badge>
			</td>

			<td className="p-4 text-left">
				<div className="flex flex-col gap-0.5">
					<span className="text-[13px] font-bold text-slate-900 leading-tight">
						{s.risque || "—"}
					</span>
					{/* On enlève l'icône Zap orange qui surcharge pour un texte gris discret */}
					<span className="text-[11px] text-slate-400 italic font-medium leading-none">
						{s.causeProbable || "Facteur technique imprévu"}
					</span>
				</div>
			</td>

			<td className="p-4 pr-10 text-right">
				{/* On passe en noir gras, le rouge est gardé pour les "Red Flags" uniquement */}
				<span className="text-sm font-black text-slate-900 font-mono tracking-tighter">
					{s.impactBudgetaire || s.impact || "—"}
				</span>
			</td>
		</tr>
	));

	return (
		<AnalysisActionCard
			noPadding
			title="Aléas et Scénarios de découverte"
			icon={<AlertTriangle className="h-5 w-5 text-amber-500" />}
			variant="amber"
		>
			{/* On enlève le -mb-6 ici pour ne pas manger le footer */}
			<AnalysisTableTemplate headers={headers} rows={rows} />

			{/* Footer propre et bien intégré */}
			<div className="p-4 bg-slate-50/50 border-t border-slate-100 rounded-b-xl">
				<p className="text-[10px] text-slate-400 italic text-center font-medium">
					* Estimations basées sur les points critiques habituels du métier.
				</p>
			</div>
		</AnalysisActionCard>
	);
}
