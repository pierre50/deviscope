"use client";

import { AlertCircle, ArrowRight, ShieldAlert } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { AnalysisActionCard } from "../../AnalysisActionCard";
import type { CriticalAlert } from "../ComparisonDetail.types";

interface ComparisonDetailAlertsProps {
	alertesCritiques: CriticalAlert[];
}

export function ComparisonDetailAlerts({
	alertesCritiques,
}: ComparisonDetailAlertsProps) {
	if (!alertesCritiques.length) return null;

	return (
		<AnalysisActionCard
			title={`Points de vigilance critiques (${alertesCritiques.length})`}
			icon={<ShieldAlert className="h-5 w-5 text-amber-600" />}
			variant="amber"
		>
			<div className="space-y-4">
				{alertesCritiques.map((alerte, i) => (
					<div
						key={i}
						className="flex items-start gap-4 bg-red-50/50 border border-red-100 p-4 rounded-xl transition-all hover:bg-red-50"
					>
						<AlertCircle className="h-5 w-5 text-red-600 mt-1 shrink-0" />

						<div className="flex-1 min-w-0">
							<div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-2">
								<span className="text-sm text-red-900 font-black uppercase tracking-tight">
									{alerte.devisConcerne}
								</span>

								{/* Utilisation du Badge unifié pour la Gravité */}
								<Badge
									variant={
										alerte.gravite === "haute" ? "destructive" : "secondary"
									}
									size="xs"
									className="w-fit"
								>
									Gravité {alerte.gravite}
								</Badge>
							</div>

							<p className="text-sm text-red-900 leading-relaxed mb-3 font-medium">
								{alerte.description}
								{alerte.montantImpacte && (
									<Badge variant="destructiveGlass" size="xs" className="ml-2">
										Impact : {alerte.montantImpacte}
									</Badge>
								)}
							</p>

							{alerte.recommandation && (
								<div className="flex items-center gap-2 pt-3 border-t border-red-200/50">
									<ArrowRight className="h-3.5 w-3.5 text-red-500" />
									<p className="text-xs text-red-700 italic font-bold">
										Conseil : {alerte.recommandation}
									</p>
								</div>
							)}
						</div>
					</div>
				))}
			</div>
		</AnalysisActionCard>
	);
}
