import { CheckCircle2, HelpCircle, ShieldAlert } from "lucide-react";
import type { TechnicalAnalysis } from "../QuoteAnalysisDetail.types";

export interface QuoteAnalysisDetailTechnicalProps {
	technicalAnalysis: TechnicalAnalysis;
}

export function QuoteAnalysisDetailTechnical({
	technicalAnalysis,
}: QuoteAnalysisDetailTechnicalProps) {
	const strengths = technicalAnalysis.strengths ?? [];
	const redFlags = technicalAnalysis.redFlags ?? [];
	const missingItems = technicalAnalysis.missingItems ?? [];

	return (
		<div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
			<div className="p-4 border-b border-slate-100 bg-slate-50/50">
				<h2 className="font-bold text-slate-900">Analyse technique du devis</h2>
			</div>

			<div className="p-6 space-y-8">
				{/* 1. RÉSUMÉ TECHNIQUE - Style "Citation Expert" */}
				{technicalAnalysis.visualSummary && (
					<div className="relative pl-6 before:absolute before:left-0 before:top-0 before:bottom-0 before:w-1 before:bg-indigo-500 before:rounded-full">
						<p className="text-sm text-slate-600 leading-relaxed italic">
							"{technicalAnalysis.visualSummary}"
						</p>
					</div>
				)}

				<div className="grid grid-cols-1 gap-8">
					{/* 2. POINTS FORTS - On mise sur la couleur, pas l'icône répétée */}
					{strengths.length > 0 && (
						<div>
							<h3 className="text-[11px] font-bold text-emerald-600 uppercase tracking-widest mb-3 flex items-center gap-2">
								<CheckCircle2 className="h-3.5 w-3.5" />
								Points forts
							</h3>
							<div className="grid grid-cols-1 md:grid-cols-2 gap-2">
								{strengths.map((item, i) => (
									<div
										key={i}
										className="bg-emerald-50/50 border border-emerald-100/50 px-3 py-2 rounded-lg text-sm text-emerald-900"
									>
										{item}
									</div>
								))}
							</div>
						</div>
					)}

					{/* 3. POINTS D'ALERTE - Un seul Shield en haut suffit */}
					{redFlags.length > 0 && (
						<div>
							<h3 className="text-[11px] font-bold text-red-600 uppercase tracking-widest mb-3 flex items-center gap-2">
								<ShieldAlert className="h-3.5 w-3.5" />
								Points d'alerte
							</h3>
							<div className="space-y-2">
								{redFlags.map((item, i) => (
									<div
										key={i}
										className="bg-red-50 border border-red-100/60 px-4 py-3 rounded-lg flex gap-3"
									>
										{/* Juste un petit tiret ou point pour la structure */}
										<div className="mt-2 w-1.5 h-1.5 rounded-full bg-red-400 shrink-0" />
										<span className="text-sm text-red-950 font-bold leading-tight">
											{item}
										</span>
									</div>
								))}
							</div>
						</div>
					)}

					{/* 4. À CLARIFIER - Style "Liste de questions" */}
					{missingItems.length > 0 && (
						<div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
							<h3 className="text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
								<HelpCircle className="h-3.5 w-3.5" />À clarifier avec
								l'entreprise
							</h3>
							<ul className="space-y-2.5">
								{missingItems.map((item, i) => (
									<li
										key={i}
										className="flex items-start gap-3 text-sm text-slate-600 leading-snug"
									>
										<span className="text-indigo-400 font-bold leading-none mt-1">
											?
										</span>
										{item}
									</li>
								))}
							</ul>
						</div>
					)}
				</div>
			</div>
		</div>
	);
}
