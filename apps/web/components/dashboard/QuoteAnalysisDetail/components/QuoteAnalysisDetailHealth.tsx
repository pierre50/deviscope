"use client";

import { StatusBadge } from "components/ui/StatusBadge";
import { AlertTriangle, ShieldAlert, ShieldCheck } from "lucide-react";
import { Callout } from "@/components/ui/Callout";
import { Typography } from "@/components/ui/Typography";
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
	// Détermination de la couleur sémantique pour Typography
	const statusColor = isCritical ? "error" : isUnknown ? "warning" : "default";

	return (
		<div>
			<div className="flex items-center justify-between mb-5">
				<div className="space-y-1">
					<Typography variant="p" bold>
						<div className="flex items-center gap-2">
							{isCritical ? (
								<ShieldAlert className="h-5 w-5" />
							) : isUnknown ? (
								<AlertTriangle className="h-5 w-5" />
							) : (
								<ShieldCheck className="h-5 w-5 text-emerald-500" />
							)}
							Solidité de l'entreprise
						</div>
					</Typography>
					<Typography variant="p">
						Analyse des registres officiels et des procédures judiciaires.
					</Typography>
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
				<Callout
					variant={isCritical ? "error" : "glass"}
				>
					<Typography variant="p" bold>
						Historique judiciaire (BODACC)
					</Typography>

					<Typography variant="p" color={statusColor}>
						{isCritical
							? legalAudit.lastProcedureType
							: isUnknown
								? "Données introuvables"
								: "Entreprise saine"}
					</Typography>

					<Typography variant="xs" color="muted">
						{isCritical
							? "Une procédure de sauvegarde ou liquidation a été publiée officiellement."
							: isUnknown
								? "Nous n'avons pas pu vérifier l'absence de procédures en cours."
								: "Aucune défaillance publiée dans les bulletins officiels depuis 2 ans."}
					</Typography>
				</Callout>

				<Callout
					variant={isCritical ? "error" : "glass"}
				>
					<Typography variant="p" bold>
						Recommandation d'engagement
					</Typography>

					<Typography variant="p" color={statusColor}>
						{isCritical
							? "Signature déconseillée"
							: isUnknown
								? "Prudence conseillée"
								: "Acompte sécurisé"}
					</Typography>

					<Typography variant="xs" color="muted">
						{isCritical
							? "Le risque de perte de l'acompte est jugé très élevé en raison de la santé de la boîte."
							: isUnknown
								? "Vérifiez l'existence réelle de l'entreprise avant de verser des fonds."
								: "La stabilité de l'entreprise permet d'envisager la signature sereinement."}
					</Typography>
				</Callout>
			</div>
		</div>
	);
}
