"use client";

import { StatusBadge } from "components/ui/StatusBadge";
import {
	AlertCircle,
	Calendar,
	CheckCircle2,
	Info,
	ShieldAlert,
	ShieldCheck,
} from "lucide-react";
import type {
	CategoryControls,
	LegalAudit,
} from "../QuoteAnalysisDetail.types";

export interface QuoteAnalysisDetailControlsProps {
	categoryControls?: CategoryControls;
	legalAudit: LegalAudit; // On injecte le legalAudit pour enrichir les cartes
}

export function QuoteAnalysisDetailControls({
	categoryControls,
	legalAudit,
}: QuoteAnalysisDetailControlsProps) {
	if (!categoryControls?.availableControls) return null;

	// 1. On transforme l'objet availableControls en Array pour boucler dessus
	const allControls = Object.entries(categoryControls.availableControls).map(
		([key, config]) => {
			// On vérifie si ce contrôle a été détecté
			const isDetected = !!categoryControls.detected?.[key];

			// Cas spécial pour le RGE : on croise avec la vraie data legalAudit
			const isRge = key === "rge";
			const finalStatus = isRge ? !!legalAudit.isRge : isDetected;

			return {
				key,
				...config,
				isOk: finalStatus,
			};
		},
	);

	// 2. On sépare les Piliers (Master) du reste
	const masters = allControls.filter((c) => c.obligatoire);
	const secondary = allControls.filter((c) => !c.obligatoire);

	const sortedMasters = [...masters].sort((a, b) =>
		a.isOk === b.isOk ? 0 : a.isOk ? 1 : -1,
	);
	return (
		<div className="space-y-4">
			<div className="grid grid-cols-1 gap-3">
				{sortedMasters.map((control, i) => {
					const isRge = control.key === "rge";

					return (
						<div
							key={i}
							className={`p-4 rounded-xl border transition-all ${
								!control.isOk
									? "bg-red-50/50 border-red-100"
									: "bg-white border-slate-200 shadow-sm"
							}`}
						>
							<div className="flex justify-between items-center">
								<div className="flex items-center gap-3">
									{/* Icône seule suffit à donner le statut */}
									{control.isOk ? (
										<div className="bg-emerald-100 p-1.5 rounded-lg">
											<CheckCircle2 className="h-4 w-4 text-emerald-600" />
										</div>
									) : (
										<div className="bg-red-100 p-1.5 rounded-lg">
											<ShieldAlert className="h-4 w-4 text-red-600" />
										</div>
									)}
									<div>
										<h3 className="font-bold text-sm text-slate-900 leading-none">
											{control.label}
										</h3>
										<p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight mt-1">
											{control.impact}
										</p>
									</div>
								</div>

								{/* ON SUPPRIME LE STATUS BADGE ICI SI C'EST OK */}
								{!control.isOk && (
									<span className="text-[9px] font-black bg-red-600 text-white px-2 py-0.5 rounded uppercase">
										Manquant
									</span>
								)}
							</div>

							{/* RGE ENRICHI : On épure à mort */}
							{isRge && control.isOk && (
								<div className="mt-4 pt-3 border-t border-slate-50 grid grid-cols-1 gap-2">
									{legalAudit.certifications?.map((cert, j) => (
										<div
											key={j}
											className="flex items-center justify-between text-xs"
										>
											<div className="flex items-center gap-2">
												<div className="w-1 h-1 rounded-full bg-emerald-500" />
												<span className="font-bold text-slate-700">
													{cert.qualification}
												</span>
											</div>
											<span className="text-[10px] text-slate-400 font-mono italic">
												Exp.{" "}
												{new Date(cert.dateFin).toLocaleDateString("fr-FR", {
													month: "2-digit",
													year: "2-digit",
												})}
											</span>
										</div>
									))}
								</div>
							)}

							{/* MESSAGE D'ALERTE : Plus discret */}
							{!control.isOk && (
								<div className="mt-3 text-[11px] text-red-700 leading-relaxed bg-white/40 p-2 rounded">
									{isRge ? legalAudit.rgeMessage : control.description}
								</div>
							)}
						</div>
					);
				})}
			</div>

			{/* SECONDAIRES : Encore plus minimalistes */}
			{secondary.length > 0 && (
				<div className="flex flex-wrap gap-x-4 gap-y-2 px-1">
					{secondary.map((s, i) => (
						<div key={i} className="flex items-center gap-1.5">
							<CheckCircle2
								className={`h-3 w-3 ${s.isOk ? "text-emerald-500" : "text-slate-300"}`}
							/>
							<span className="text-[11px] text-slate-500 font-medium">
								{s.label}
							</span>
						</div>
					))}
				</div>
			)}
		</div>
	);
}
