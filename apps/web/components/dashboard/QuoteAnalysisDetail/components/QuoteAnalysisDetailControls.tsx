"use client";

import type { QuoteAnalysis } from "@deviscope/shared";
import { BUILDING_CONTROLS } from "@deviscope/shared";
import { CheckCircle2, Circle, HardHat, Leaf } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Callout } from "@/components/ui/Callout";
import { List } from "@/components/ui/List";
import { Typography } from "@/components/ui/Typography";

export interface QuoteAnalysisDetailControlsProps {
	categoryControls?: QuoteAnalysis.CategoryControls;
	legalAudit: QuoteAnalysis.LegalAudit;
}

export function QuoteAnalysisDetailControls({
	categoryControls,
	legalAudit,
}: QuoteAnalysisDetailControlsProps) {
	const allControls = Object.entries(BUILDING_CONTROLS).map(([key, config]) => {
		const isDetected = !!categoryControls?.detected?.[key];
		const isRge = key === "rge";
		const isDecennale = key === "assuranceDecennale";
		const finalStatus = isRge ? !!legalAudit.isRge : isDetected;

		return {
			key,
			...config,
			isOk: finalStatus,
			isRge,
			isDecennale,
		};
	});

	const masters = allControls.filter((c) => c.obligatoire);
	const secondary = allControls.filter((c) => !c.obligatoire);
	const sortedSecondary = [...secondary].sort((a, b) =>
		a.isOk === b.isOk ? 0 : a.isOk ? -1 : 1,
	);
	const sortedMasters = [...masters].sort((a, b) =>
		a.isOk === b.isOk ? 0 : a.isOk ? 1 : -1,
	);

	// Assurances extraites par GPT
	const assuranceDecennale = legalAudit.assurances?.find(
		(a) =>
			a.type?.toLowerCase().includes("décennale") ||
			a.type?.toLowerCase().includes("decennale"),
	);

	return (
		<div className="space-y-6">
			<div className="grid grid-cols-1 gap-5">
				{sortedMasters.map((control, i: number) => {
					return (
						<Callout
							variant="minimal"
							key={i}
							icon={control.isRge ? Leaf : HardHat}
							iconVariant={!control.isOk ? "error" : "success"}
						>
							<div className="flex justify-between items-center">
								<Typography variant="h3">{control.label}</Typography>
								{!control.isOk && (
									<Badge variant="destructiveGlass">Manquant</Badge>
								)}
							</div>
							<Typography variant="p">{control.impact}</Typography>

							{/* Détails RGE */}
							{control.isRge && control.isOk && (
								<List
									color="success"
									className="mt-1"
									items={(legalAudit.certifications || []).map((cert, j) => (
										<div key={j} className="flex justify-between gap-4">
											<Typography variant="sm" color="muted">
												{cert.qualification}
											</Typography>
											<Typography
												variant="sm"
												italic
												color="muted"
												className="w-[10ch] shrink-0 text-right tabular-nums"
											>
												exp.{" "}
												{new Date(cert.dateFin).toLocaleDateString("fr-FR", {
													month: "2-digit",
													year: "2-digit",
												})}
											</Typography>
										</div>
									))}
								/>
							)}

							{control.isRge && !control.isOk && (
								<Typography variant="sm" color="muted" className="mt-1">
									{legalAudit.rgeMessage}
								</Typography>
							)}

							{/* Détails Assurance Décennale */}
							{control.isDecennale && control.isOk && assuranceDecennale && (
								<List
									color="success"
									className="mt-1"
									items={[
										assuranceDecennale.assureur && (
											<div
												key="assureur"
												className="flex justify-between gap-4"
											>
												<Typography variant="sm" color="muted">
													{assuranceDecennale.assureur}
												</Typography>
											</div>
										),
										assuranceDecennale.numeroPolice && (
											<div key="police" className="flex justify-between gap-4">
												<Typography variant="sm" color="muted">
													Police n°{assuranceDecennale.numeroPolice}
												</Typography>
											</div>
										),
										assuranceDecennale.validiteJusquau && (
											<div
												key="validite"
												className="flex justify-between gap-4"
											>
												<Typography variant="sm" color="muted" italic>
													Valide jusqu'au{" "}
													{new Date(
														assuranceDecennale.validiteJusquau,
													).toLocaleDateString("fr-FR", {
														month: "long",
														year: "numeric",
													})}
												</Typography>
											</div>
										),
									].filter(Boolean)}
								/>
							)}
						</Callout>
					);
				})}

				{sortedSecondary.length > 0 && (
					<div className="space-y-2 px-1">
						<Typography>Points de contrôle secondaires</Typography>
						<div className="flex flex-wrap gap-2">
							{sortedSecondary.map((s, i) => (
								<Badge
									key={i}
									variant={s.isOk ? "successGlass" : "glass"}
									className="flex items-center gap-1.5 py-1 transition-all"
								>
									{s.isOk ? (
										<CheckCircle2 className="h-3 w-3" />
									) : (
										<Circle className="h-3 w-3" />
									)}
									{s.label}
								</Badge>
							))}
						</div>
					</div>
				)}
			</div>
		</div>
	);
}
