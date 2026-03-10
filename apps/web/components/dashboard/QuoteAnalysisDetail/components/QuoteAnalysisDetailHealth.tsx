"use client";

import type { QuoteAnalysis } from "@deviscope/shared";
import { Building2, Gavel } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Callout } from "@/components/ui/Callout";
import { List } from "@/components/ui/List";
import { Typography } from "@/components/ui/Typography";

export interface QuoteAnalysisDetailHealthProps {
	legalAudit: QuoteAnalysis.LegalAudit;
}

export function QuoteAnalysisDetailHealth({
	legalAudit,
}: QuoteAnalysisDetailHealthProps) {
	const historique = legalAudit.historique;
	const isSiretValid = legalAudit.siretValid;
	const isCritical = legalAudit.healthStatus === "CRITICAL";
	const isUnknown = !isSiretValid;
	const hasRecidive = (legalAudit.historique?.length || 0) > 1;
	const isClosed = legalAudit.isClosed;

	const statusColor =
		isCritical || hasRecidive
			? "destructiveGlass"
			: isUnknown
				? "secondary"
				: "successGlass";

	return (
		<>
			<Callout
				variant="minimal"
				icon={Building2}
				iconVariant={!isSiretValid || isClosed ? "error" : "success"}
			>
				<div className="flex justify-between items-center">
					<Typography variant="h3">Existence légale (SIRENE)</Typography>
					<Badge
						variant={
							!isSiretValid || isClosed ? "destructiveGlass" : "successGlass"
						}
					>
						{isClosed
							? "Entreprise Fermée"
							: isSiretValid
								? "SIRET Valide"
								: "SIRET Inconnu"}
					</Badge>
				</div>
				<Typography color="muted" variant="sm">
					{!isSiretValid
						? "Le SIRET est introuvable. Attention, cela peut être une erreur de saisie ou une entreprise inexistante."
						: isClosed
							? "L'entreprise a cessé son activité. Ne signez aucun document avec cette entité."
							: `Entreprise enregistrée activement sous le nom de ${legalAudit.companyName}.`}
				</Typography>
			</Callout>

			<Callout
				variant="minimal"
				icon={Gavel}
				iconVariant={
					isCritical || hasRecidive ? "error" : isUnknown ? "muted" : "success"
				}
			>
				<Typography variant="h3" className="flex justify-between items-center">
					Historique judiciaire (BODACC)
					<Badge variant={statusColor}>
						{isCritical
							? legalAudit.lastProcedureType
							: hasRecidive
								? "Récidive détectée"
								: isUnknown
									? "Données introuvables"
									: "Entreprise saine"}
					</Badge>
				</Typography>

				<Typography variant="p">
					Analyse des registres officiels et des procédures judiciaires.
				</Typography>

				<Typography color="muted" variant="sm">
					{isCritical
						? "Une procédure de sauvegarde ou liquidation a été publiée officiellement."
						: hasRecidive
							? "L'entreprise présente plusieurs inscriptions au BODACC. Cette situation indique une instabilité financière chronique. Signature fortement déconseillée."
							: isUnknown
								? "Nous n'avons pas pu vérifier l'absence de procédures en cours."
								: "Aucune défaillance publiée dans les bulletins officiels depuis 2 ans."}
				</Typography>

				{historique && historique.length > 0 && (
					<div className="pt-3 mt-3 border-t border-current/10 space-y-3">
						<Typography bold>Détail des publications</Typography>
						<List
							items={historique.map((proc, i: number) => (
								<span
									key={i}
									className="flex justify-between items-center w-full"
								>
									<span className="flex flex-col gap-1">
										<Typography variant="sm" bold>
											{proc.type}
										</Typography>
										<Typography variant="sm" color="muted">
											Publié le {proc.date}
										</Typography>
									</span>
									<Typography variant="sm" italic color="muted">
										-{proc.daysAgo}j
									</Typography>
								</span>
							))}
						/>
					</div>
				)}
			</Callout>
		</>
	);
}
