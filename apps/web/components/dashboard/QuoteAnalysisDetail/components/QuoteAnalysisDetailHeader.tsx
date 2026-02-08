"use client";

import { CircularGauge } from "components/ui/CircularGauge";
import { StatusBadge } from "components/ui/StatusBadge";
import type {
	LegalAudit,
	RawExtraction,
	TechnicalAnalysis,
} from "../QuoteAnalysisDetail.types";

export interface QuoteAnalysisDetailHeaderProps {
	legalAudit: LegalAudit;
	rawExtraction: RawExtraction;
	technicalAnalysis: TechnicalAnalysis;
	globalScore: number;
}

export function QuoteAnalysisDetailHeader({
	legalAudit,
	rawExtraction,
	technicalAnalysis,
	globalScore,
}: QuoteAnalysisDetailHeaderProps) {
	return (
		<div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-xl p-8 text-white shadow-xl relative overflow-hidden">
			{/* Un petit effet de lumière pour le côté premium au lieu du shield */}
			<div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -mr-32 -mt-32" />

			<div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
				<div className="flex-1">
					<h1 className="text-3xl font-black tracking-tight mb-1">
						Analyse de devis
					</h1>
					<p className="text-slate-400 text-lg font-medium mb-6 uppercase tracking-wider">
						{legalAudit.companyName || rawExtraction.entreprise}
					</p>

					<div className="flex flex-wrap gap-3">
						{/* On simplifie les badges : pas besoin de shield à l'intérieur */}
						<StatusBadge status={legalAudit.siretValid} label="SIRET" />
						{legalAudit.isRge && (
							<span className="px-3 py-1 bg-emerald-500/20 border border-emerald-500/50 rounded-lg text-[11px] font-bold text-emerald-400 uppercase">
								Certifié RGE
							</span>
						)}
						<StatusBadge
							status={legalAudit.insuranceMention}
							label="Assurance"
						/>
						<span className="px-3 py-1 bg-white/10 rounded-lg text-[11px] font-bold uppercase text-slate-300">
							Prix {technicalAnalysis.priceFeeling}
						</span>
					</div>
				</div>

				{/* La jauge donne déjà la note visuellement */}
				<div className="flex flex-col items-center gap-2">
					<CircularGauge score={globalScore} size="lg" />
					<span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
						Score Global
					</span>
				</div>
			</div>
		</div>
	);
}
