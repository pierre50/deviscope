"use client";

import { AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Callout } from "@/components/ui/Callout";
import { Typography } from "@/components/ui/Typography";
import type { LegalAudit } from "../QuoteAnalysisDetail.types";

export interface QuoteAnalysisDetailBodaccProps {
	legalAudit: LegalAudit;
	hasRecidive: boolean;
}

const FAKE_LEGAL_AUDIT: LegalAudit = {
	historique: [
		{
			type: "Redressement Judiciaire",
			date: "12/01/2026",
			daysAgo: 31,
		},
		{
			type: "Procédure de Sauvegarde",
			date: "15/05/2025",
			daysAgo: 273,
		},
		{
			type: "Dépôt de bilan",
			date: "02/02/2024",
			daysAgo: 741,
		},
	],
};

export function QuoteAnalysisDetailBodacc({
	legalAudit,
	hasRecidive,
}: QuoteAnalysisDetailBodaccProps) {
	const historique = legalAudit.historique;
	if (!historique || historique.length === 0) return null;

	return (
		<div>
			<div className="flex items-center justify-between mb-4">
				<Typography variant="p" bold>
					<div className="flex items-center gap-2">
						<AlertCircle className="h-5 w-5 text-destructive" />
						Antécédents légaux ({historique.length})
					</div>
				</Typography>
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
					<Callout key={i} variant="glass">
						<div>
							<Typography variant="p">{proc.type}</Typography>
							<Typography variant="xs" italic color="muted">
								Publié le {proc.date} • il y a {proc.daysAgo} jours
							</Typography>
						</div>
					</Callout>
				))}
			</div>

			{hasRecidive && (
				<Callout variant="error" icon={AlertCircle} className="mt-4">
					<Typography variant="p" bold>
						Vigilance : Récidive détectée
					</Typography>
					<Typography>
						L'entreprise présente plusieurs inscriptions au BODACC. Cette
						situation indique une instabilité financière chronique. Signature
						fortement déconseillée.
					</Typography>
				</Callout>
			)}
		</div>
	);
}
