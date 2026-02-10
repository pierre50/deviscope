"use client";

import { AlertCircle, AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import type { LegalAudit } from "../QuoteAnalysisDetail.types";

export interface QuoteAnalysisDetailBodaccProps {
	legalAudit: LegalAudit;
	hasRecidive: boolean;
}

export function QuoteAnalysisDetailBodacc({
	legalAudit,
	hasRecidive,
}: QuoteAnalysisDetailBodaccProps) {
	const historique = legalAudit.historique;
	if (!historique || historique.length === 0) return null;

	return (
		<div className="bg-red-50/50 border-y border-red-100 overflow-hidden">
			<div className="p-6">
				<div className="flex items-center justify-between mb-4">
					<h3 className="font-bold flex items-center gap-2 text-red-700">
						<AlertCircle className="h-5 w-5" />
						Antécédents légaux ({historique.length})
					</h3>
					{hasRecidive && (
						<Badge
							variant="destructive"
							size="xs"
							className="animate-pulse shadow-sm shadow-red-500/20"
						>
							Risque Critique
						</Badge>
					)}
				</div>

				<div className="grid grid-cols-1 md:grid-cols-2 gap-3">
					{historique.map((proc, i) => (
						<div
							key={i}
							className="flex items-start gap-3 bg-white border border-red-100 p-3 rounded-[var(--radius)] shadow-sm"
						>
							<AlertTriangle className="h-4 w-4 text-red-500 mt-0.5 shrink-0" />
							<div>
								<p className="text-sm font-bold text-red-900 leading-tight">
									{proc.type}
								</p>
								<p className="text-[11px] text-red-600 mt-1 font-medium">
									Publié le {proc.date} • il y a {proc.daysAgo} jours
								</p>
							</div>
						</div>
					))}
				</div>

				{hasRecidive && (
					<div className="mt-4 p-4 bg-red-900 rounded-[var(--radius)] text-red-50 flex items-start gap-3 border border-red-950">
						<AlertCircle className="h-5 w-5 shrink-0 text-red-400" />
						<div>
							<p className="font-bold text-sm">Vigilance : Récidive détectée</p>
							<p className="text-xs opacity-80 leading-relaxed">
								L'entreprise présente plusieurs inscriptions au BODACC. Cette
								situation indique une instabilité financière chronique.
								Signature fortement déconseillée.
							</p>
						</div>
					</div>
				)}
			</div>
		</div>
	);
}
