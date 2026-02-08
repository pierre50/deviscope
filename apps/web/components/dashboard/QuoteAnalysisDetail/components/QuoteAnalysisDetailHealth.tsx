"use client";

import { StatusBadge } from "components/ui/StatusBadge";
import {
	AlertCircle,
	AlertTriangle,
	Info,
	ShieldAlert,
	ShieldCheck,
} from "lucide-react";
import type { LegalAudit } from "../QuoteAnalysisDetail.types";

export interface QuoteAnalysisDetailHealthProps {
	legalAudit: LegalAudit;
	isCritical: boolean;
	isUnknown: boolean;
}

export function QuoteAnalysisDetailHealth({
	legalAudit,
	isCritical,
	isUnknown,
}: QuoteAnalysisDetailHealthProps) {
	return (
		<>
			<div className="flex items-center justify-between mb-5">
				<div className="space-y-1">
					<h3
						className={`font-bold text-base flex items-center gap-2 ${
							isCritical
								? "text-red-700"
								: isUnknown
									? "text-amber-700"
									: "text-slate-800"
						}`}
					>
						{isCritical ? (
							<ShieldAlert className="h-5 w-5" />
						) : isUnknown ? (
							<AlertTriangle className="h-5 w-5 text-amber-500" />
						) : (
							<ShieldCheck className="h-5 w-5 text-emerald-500" />
						)}
						Solidité de l'entreprise
					</h3>
					<p className="text-[11px] text-slate-500 font-medium">
						Analyse des registres officiels et des procédures judiciaires.
					</p>
				</div>
				<StatusBadge
					status={!isCritical && !isUnknown}
					label={
						isCritical
							? "ALERTE CRITIQUE"
							: isUnknown
								? "INFOS PARTIELLES"
								: "CONFIANCE ÉLEVÉE"
					}
				/>
			</div>

			<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
				{/* Bloc procédures - On explique le BODACC implicitement */}
				<div
					className={`p-4 rounded-xl border ${
						isCritical
							? "bg-red-50 border-red-100"
							: isUnknown
								? "bg-amber-50 border-amber-100"
								: "bg-white border-slate-100"
					}`}
				>
					<p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
						Historique judiciaire (BODACC)
					</p>
					<p
						className={`text-sm font-bold mb-1 ${isCritical ? "text-red-600" : "text-slate-800"}`}
					>
						{isCritical
							? legalAudit.lastProcedureType
							: isUnknown
								? "Données introuvables"
								: "Entreprise saine"}
					</p>
					<p className="text-[11px] text-slate-500 leading-tight">
						{isCritical
							? "Une procédure de sauvegarde ou liquidation a été publiée officiellement."
							: isUnknown
								? "Nous n'avons pas pu vérifier l'absence de procédures en cours."
								: "Aucune défaillance publiée dans les bulletins officiels depuis 2 ans."}
					</p>
				</div>

				{/* Bloc confiance - On explique le risque de signature */}
				<div
					className={`p-4 rounded-xl border ${
						isCritical
							? "bg-red-50 border-red-100"
							: isUnknown
								? "bg-amber-50 border-amber-100"
								: "bg-white border-slate-100"
					}`}
				>
					<p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
						Recommandation d'engagement
					</p>
					<div className="flex items-center gap-2 mb-1">
						<p
							className={`text-sm font-bold ${isCritical ? "text-red-600" : "text-slate-800"}`}
						>
							{isCritical
								? "Signature déconseillée"
								: isUnknown
									? "Prudence conseillée"
									: "Acompte sécurisé"}
						</p>
					</div>
					<p className="text-[11px] text-slate-500 leading-tight">
						{isCritical
							? "Le risque de perte de l'acompte est jugé très élevé en raison de la santé de la boîte."
							: isUnknown
								? "Vérifiez l'existence réelle de l'entreprise avant de verser des fonds."
								: "La stabilité de l'entreprise permet d'envisager la signature sereinement."}
					</p>
				</div>
			</div>
		</>
	);
}
