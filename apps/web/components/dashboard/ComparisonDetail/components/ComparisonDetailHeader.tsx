"use client";

import { CircularGauge } from "components/ui/CircularGauge";
import type {
	DevisDetailedAnalysis,
	FinalRanking,
} from "../ComparisonDetail.types";

interface ComparisonDetailHeaderProps {
	classementFinal: FinalRanking[]; // C'est un tableau de rankings
	analyseParDevis: DevisDetailedAnalysis[];
}

export function ComparisonDetailHeader({
	classementFinal,
	analyseParDevis,
}: ComparisonDetailHeaderProps) {
	const topDevis = classementFinal?.[0];
	const devisCount = analyseParDevis.length;

	return (
		/* On reprend le dégradé Slate exact de ton Quote Header */
		<div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-xl p-8 text-white shadow-xl relative overflow-hidden">
			{/* Effet de lumière "Primary" (bleu/indigo très discret) comme sur le quote */}
			<div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -mr-32 -mt-32" />

			<div className="flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
				<div className="flex-1 space-y-4">
					<div>
						<h1 className="text-3xl font-black tracking-tight mb-1">
							Synthèse de l'Audit
						</h1>
						{/* On reprend le style du nom d'entreprise : Slate-400, Large, Medium, Uppercase */}
						<p className="text-slate-400 text-lg font-medium uppercase tracking-wider">
							{devisCount} propositions analysées
						</p>
					</div>

					<div className="flex flex-wrap gap-3">
						{/* On utilise les badges dans le style "Quote" */}
						<div className="px-3 py-1 bg-indigo-500/20 border border-indigo-500/50 rounded-lg text-[11px] font-bold text-indigo-400 uppercase">
							Audit Multicritères
						</div>
						<div className="px-3 py-1 bg-white/10 rounded-lg text-[11px] font-bold uppercase text-slate-300">
							Màj le {new Date().toLocaleDateString("fr-FR")}
						</div>
					</div>
				</div>

				{topDevis && (
					<div className="flex flex-col items-center gap-3">
						{/* Jauge identique au quote pour une cohérence parfaite */}
						<CircularGauge score={topDevis.note * 10} size="lg" />
						<div className="text-center">
							<span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
								Meilleur Score
							</span>
							<p className="text-sm font-bold text-indigo-400 truncate max-w-[140px]">
								{topDevis.devis}
							</p>
						</div>
					</div>
				)}
			</div>
		</div>
	);
}
