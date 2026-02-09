"use client";

import { CheckCircle2, ShieldAlert } from "lucide-react";
import { Badge } from "@/components/ui/Badge"; // Import de ton composant unifié
import type {
	CategoryControls,
	LegalAudit,
} from "../QuoteAnalysisDetail.types";

export interface QuoteAnalysisDetailControlsProps {
	categoryControls?: CategoryControls;
	legalAudit: LegalAudit;
}

export function QuoteAnalysisDetailControls({
	categoryControls,
	legalAudit,
}: QuoteAnalysisDetailControlsProps) {
	if (!categoryControls?.availableControls) return null;

	const allControls = Object.entries(categoryControls.availableControls).map(
		([key, config]) => {
			const isDetected = !!categoryControls.detected?.[key];
			const isRge = key === "rge";
			const finalStatus = isRge ? !!legalAudit.isRge : isDetected;

			return {
				key,
				...config,
				isOk: finalStatus,
			};
		},
	);

	const masters = allControls.filter((c) => c.obligatoire);
	const secondary = allControls.filter((c) => !c.obligatoire);

	const sortedMasters = [...masters].sort((a, b) =>
		a.isOk === b.isOk ? 0 : a.isOk ? 1 : -1,
	);

	return (
		<div className="space-y-6">
			<div className="grid grid-cols-1 gap-3">
				{sortedMasters.map((control, i) => {
					const isRge = control.key === "rge";

					return (
						<div
							key={i}
							className={`p-4 rounded-xl border transition-all ${
								!control.isOk
									? "bg-red-50/50 border-red-100 shadow-sm"
									: "bg-white border-slate-200 shadow-sm"
							}`}
						>
							<div className="flex justify-between items-center">
								<div className="flex items-center gap-3">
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
										<p className="text-[10px] text-slate-400 font-black uppercase tracking-tight mt-1.5">
											{control.impact}
										</p>
									</div>
								</div>

								{/* UTILISATION DU BADGE UNIFIÉ */}
								{!control.isOk && (
									<Badge variant="destructive" size="xs">
										Manquant
									</Badge>
								)}
							</div>

							{/* RGE ENRICHI */}
							{isRge && control.isOk && (
								<div className="mt-4 pt-3 border-t border-slate-50 grid grid-cols-1 gap-2">
									{legalAudit.certifications?.map((cert, j) => (
										<div
											key={j}
											className="flex items-center justify-between text-[11px]"
										>
											<div className="flex items-center gap-2">
												<div className="w-1 h-1 rounded-full bg-emerald-500" />
												<span className="font-bold text-slate-700">
													{cert.qualification}
												</span>
											</div>
											<Badge
												variant="glass"
												size="xs"
												className="font-mono lowercase italic"
											>
												exp.{" "}
												{new Date(cert.dateFin).toLocaleDateString("fr-FR", {
													month: "2-digit",
													year: "2-digit",
												})}
											</Badge>
										</div>
									))}
								</div>
							)}

							{!control.isOk && (
								<div className="mt-3 text-[11px] text-red-700 leading-relaxed bg-white/60 p-3 rounded-lg border border-red-100/50 font-medium">
									{isRge ? legalAudit.rgeMessage : control.description}
								</div>
							)}
						</div>
					);
				})}
			</div>

			{/* SECONDAIRES : Utilisation des badges glass pour la propreté */}
			{secondary.length > 0 && (
				<div className="flex flex-wrap gap-2 px-1">
					{secondary.map((s, i) => (
						<Badge
							key={i}
							variant={s.isOk ? "primaryGlass" : "glass"}
							size="xs"
							className="flex items-center gap-1.5 py-1"
						>
							<CheckCircle2
								className={`h-3 w-3 ${s.isOk ? "text-primary" : "text-slate-400"}`}
							/>
							{s.label}
						</Badge>
					))}
				</div>
			)}
		</div>
	);
}
