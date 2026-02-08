"use client";

import { AlertCircle, ArrowRight } from "lucide-react";
import type { CriticalAlert } from "../ComparisonDetail.types";

interface ComparisonDetailAlertsProps {
	alertesCritiques: CriticalAlert[];
}

export function ComparisonDetailAlerts({
	alertesCritiques,
}: ComparisonDetailAlertsProps) {
	if (!alertesCritiques.length) return null;

	return (
		<div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
			{/* Header identique à TechnicalAnalysis */}
			<div className="p-4 border-b border-slate-100 bg-slate-50/50">
				<h2 className="font-bold text-slate-900 flex items-center gap-2">
					Points de vigilance critiques ({alertesCritiques.length})
				</h2>
			</div>

			<div className="p-6 space-y-3">
				{alertesCritiques.map((alerte, i) => (
					<div
						key={i}
						className="flex items-start gap-4 bg-red-50 border border-red-100 p-4 rounded-lg transition-all"
					>
						{/* L'icône du style TechnicalAnalysis */}
						<AlertCircle className="h-5 w-5 text-red-600 mt-0.5 shrink-0" />

						<div className="flex-1 min-w-0">
							<div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-2">
								{/* Nom de l'entreprise en gras comme dans tes exemples */}
								<span className="text-sm text-red-900 font-bold uppercase tracking-tight">
									{alerte.devisConcerne}
								</span>
								{/* Badge de gravité discret */}
								<span
									className={`w-fit px-2 py-0.5 rounded text-[10px] font-black uppercase ${
										alerte.gravite === "haute"
											? "bg-red-200 text-red-800"
											: "bg-orange-100 text-orange-700"
									}`}
								>
									Gravité {alerte.gravite}
								</span>
							</div>

							{/* La description de l'alerte */}
							<p className="text-sm text-red-900 leading-relaxed mb-3">
								{alerte.description}
								{alerte.montantImpacte && (
									<span className="ml-2 font-black underline decoration-red-300">
										Impact : {alerte.montantImpacte}
									</span>
								)}
							</p>

							{/* Recommandation style "Note" du TechnicalAnalysis */}
							{alerte.recommandation && (
								<div className="flex items-center gap-2 pt-2 border-t border-red-200/50">
									<ArrowRight className="h-3.5 w-3.5 text-red-500" />
									<p className="text-xs text-red-700 italic font-medium">
										{alerte.recommandation}
									</p>
								</div>
							)}
						</div>
					</div>
				))}
			</div>
		</div>
	);
}
