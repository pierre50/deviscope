"use client";

import { CheckCircle2, Circle, ShieldAlert } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Callout } from "@/components/ui/Callout";
import { List } from "@/components/ui/List";
import { Typography } from "@/components/ui/Typography";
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
	const sortedSecondary = [...secondary].sort((a, b) =>
		a.isOk === b.isOk ? 0 : a.isOk ? -1 : 1,
	);
	const sortedMasters = [...masters].sort((a, b) =>
		a.isOk === b.isOk ? 0 : a.isOk ? 1 : -1,
	);

	return (
		<div className="space-y-6">
			<div className="grid grid-cols-1 gap-5">
				{sortedMasters.map((control, i) => {
					const isRge = control.key === "rge";

					return (
						<Callout
							variant="minimal"
							key={i}
							icon={control.isOk ? CheckCircle2 : ShieldAlert}
							iconVariant={!control.isOk ? "error" : "success"}
						>
							<div className="flex justify-between items-center">
								<Typography variant="h3">{control.label}</Typography>

								{!control.isOk && <Badge variant="destructive">Manquant</Badge>}
							</div>
							<Typography variant="p">{control.impact}</Typography>

							{isRge && control.isOk && (
								<List
									color="success"
									className="mt-1"
									items={(legalAudit.certifications || []).map((cert, j) => (
										<div key={j} className="flex justify-between gap-4">
											<Typography variant="xs" color="muted">
												{cert.qualification}
											</Typography>

											<Typography
												variant="xs"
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

							{!control.isOk && (
								<Typography variant="xs" color="muted" className="mt-1">
									{isRge ? legalAudit.rgeMessage : control.description}
								</Typography>
							)}
						</Callout>
					);
				})}
			</div>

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
	);
}
