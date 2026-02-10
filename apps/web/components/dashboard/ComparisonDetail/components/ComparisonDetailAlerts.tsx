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
			icon={ShieldAlert}
			variant="neutral"
			noPadding
		>
			<div className="divide-y divide-slate-100">
				{alertesCritiques.map((alerte, i) => (
					<div
						key={i}
						className="group relative flex items-start gap-5 p-5 hover:bg-red-50/30 transition-colors"
					>
						{/* Barre d'accentuation rouge à gauche pour le côté "Critique" */}
						{alerte.gravite === "haute" && (
							<div className="absolute left-0 top-0 bottom-0 w-1 bg-red-500" />
						)}

						<div className="mt-1 shrink-0">
							<div className="h-8 w-8 rounded-full bg-red-100 flex items-center justify-center">
								<AlertCircle className="h-5 w-5 text-red-600" />
							</div>
						</div>

						<div className="flex-1 min-w-0">
							<div className="flex items-center justify-between gap-3 mb-1">
								<span className="text-xs font-black text-red-600 uppercase tracking-widest">
									{alerte.devisConcerne}
								</span>
								<Badge
									variant={
										alerte.gravite === "haute" ? "destructive" : "outline"
									}
									size="xs"
								>
									{alerte.gravite === "haute" ? "CRITIQUE" : "MODÉRÉ"}
								</Badge>
							</div>

							<p className="text-sm text-slate-700 leading-relaxed font-semibold">
								{alerte.description}
								{alerte.montantImpacte && (
									<span className="ml-2 inline-flex items-center text-red-600 font-mono text-[13px] font-black">
										[{alerte.montantImpacte}]
									</span>
								)}
							</p>

							{alerte.recommandation && (
								<div className="mt-3 flex items-start gap-2 text-[12px] text-slate-500 bg-slate-50 p-2.5 rounded-[var(--radius)] border border-slate-100">
									<ArrowRight className="h-3.5 w-3.5 text-primary mt-0.5 shrink-0" />
									<p className="italic">
										<span className="font-bold text-slate-700 not-italic">
											Conseil expert :
										</span>{" "}
										{alerte.recommandation}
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
