"use client";

import {
	AlertTriangle,
	ArrowRight,
	CheckCircle2,
	TrendingDown,
	TrendingUp,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export const FakeAnalysisResults = () => {
	return (
		<div className="space-y-4 w-full animate-in fade-in slide-in-from-bottom-3 duration-700">
			{/* --- CARD PRINCIPALE : LE BUDGET --- */}
			<Card className="overflow-hidden border-none shadow-lg bg-gradient-to-br from-blue-600 to-blue-700 text-white">
				<div className="p-6">
					<div className="flex justify-between items-start">
						<div>
							<p className="text-blue-100 text-xs font-bold uppercase tracking-wider">
								Estimation Deviscope
							</p>
							<h3 className="text-4xl font-black mt-1 italic">18 450 €</h3>
						</div>
						<Badge className="bg-white/20 hover:bg-white/30 text-white border-none backdrop-blur-md">
							Standard 2026
						</Badge>
					</div>

					<div className="mt-6 grid grid-cols-2 gap-4 border-t border-white/10 pt-4">
						<div className="flex gap-2 items-center">
							<TrendingUp className="h-4 w-4 text-blue-200" />
							<div className="text-[10px]">
								<p className="opacity-70 leading-none">Fourchette haute</p>
								<p className="font-bold">21 200 €</p>
							</div>
						</div>
						<div className="flex gap-2 items-center">
							<TrendingDown className="h-4 w-4 text-blue-200" />
							<div className="text-[10px]">
								<p className="opacity-70 leading-none">Fourchette basse</p>
								<p className="font-bold">15 800 €</p>
							</div>
						</div>
					</div>
				</div>
			</Card>

			{/* --- ANALYSE DES POINTS CLÉS --- */}
			<div className="grid grid-cols-1 gap-3">
				<div className="flex items-center gap-3 p-3 bg-white border rounded-2xl shadow-sm">
					<div className="h-10 w-10 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600 shrink-0">
						<AlertTriangle className="h-5 w-5" />
					</div>
					<div className="flex-1 min-w-0">
						<p className="text-xs font-bold text-gray-900">
							Point de vigilance
						</p>
						<p className="text-[11px] text-gray-500 truncate">
							Le poste "Électricité" semble sous-évalué de 15%.
						</p>
					</div>
					<ArrowRight className="h-4 w-4 text-gray-300" />
				</div>

				<div className="flex items-center gap-3 p-3 bg-white border rounded-2xl shadow-sm">
					<div className="h-10 w-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0">
						<CheckCircle2 className="h-5 w-5" />
					</div>
					<div className="flex-1 min-w-0">
						<p className="text-xs font-bold text-gray-900">Opportunité</p>
						<p className="text-[11px] text-gray-500 truncate">
							Éligible à MaPrimeRénov&apos; (est. 2 400 €).
						</p>
					</div>
					<ArrowRight className="h-4 w-4 text-gray-300" />
				</div>
			</div>

			{/* --- SMALL FOOTER --- */}
			<p className="text-[10px] text-center text-gray-400 italic">
				Analyse basée sur 142 points de comparaison locaux.
			</p>
		</div>
	);
};
