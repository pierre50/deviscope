import type { QuoteAnalysis } from "@deviscope/shared";
import { safe } from "@deviscope/shared";
import {
	AlertCircle,
	Banknote,
	Calendar,
	CalendarX,
	Clock,
	FileText,
	Tag,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Callout } from "@/components/ui/Callout";
import { DataPoint } from "@/components/ui/DataPoint";
import { List } from "@/components/ui/List";
import { Typography } from "@/components/ui/Typography";
import { AnalysisActionCard } from "../../AnalysisActionCard";

export interface QuoteAnalysisDetailAmountProps {
	rawExtraction: QuoteAnalysis.RawExtraction;
}

function formatDate(dateStr: string | null | undefined): string {
	if (!dateStr) return "—";
	const d = new Date(dateStr);
	if (Number.isNaN(d.getTime())) return dateStr;
	return d.toLocaleDateString("fr-FR", {
		day: "2-digit",
		month: "long",
		year: "numeric",
	});
}

export function QuoteAnalysisDetailAmount({
	rawExtraction,
}: QuoteAnalysisDetailAmountProps) {
	const { acompte, remise, expirationDate, incoherences = [] } = rawExtraction;

	// isExpired calculé côté front
	const isExpired = expirationDate
		? new Date(expirationDate) < new Date()
		: false;

	const hasAcompte = acompte?.percent != null || acompte?.montant != null;
	const hasRemise = remise?.percent != null || remise?.montant != null;

	return (
		<AnalysisActionCard title="Conditions Financières">
			<div className="space-y-5">
				{/* Totaux */}
				<div className="flex flex-col md:flex-row gap-3">
					<Callout variant="muted" className="flex-1">
						<Typography variant="p">Total HT</Typography>
						<Typography variant="h3">
							{safe(rawExtraction.totalHt, 0).toLocaleString("fr-FR")} €
						</Typography>
					</Callout>
					<Callout variant="dark" className="flex-1">
						<Typography variant="p" color="white">
							Total TTC
						</Typography>
						<Typography variant="h2" color="white" bold>
							{safe(rawExtraction.totalTtc, 0).toLocaleString("fr-FR")} €
						</Typography>
					</Callout>
				</div>

				{/* Métadonnées */}
				<div className="grid grid-cols-2 gap-y-4 gap-x-2 pt-2">
					<DataPoint
						icon={Calendar}
						label="Date du devis"
						value={
							rawExtraction.dateDevis
								? formatDate(rawExtraction.dateDevis)
								: "Non précisée"
						}
					/>
					<DataPoint
						icon={FileText}
						label="N° Devis"
						value={rawExtraction.numeroDevis}
					/>
					<DataPoint
						icon={Clock}
						label="Délai d'exécution"
						value={rawExtraction.delaiExecution}
					/>
					<DataPoint
						icon={CalendarX}
						label="Expiration"
						value={
							expirationDate
								? `${formatDate(expirationDate)}${isExpired ? " — Expiré" : ""}`
								: "Non précisée"
						}
					/>
					<DataPoint
						icon={Banknote}
						label="Paiement"
						value={rawExtraction.conditionsPaiement}
						className="col-span-2"
					/>
				</div>

				{/* Acompte */}
				{hasAcompte && (
					<Callout
						variant="minimal"
						icon={Banknote}
						iconVariant={(acompte.percent ?? 0) > 30 ? "error" : "primary"}
					>
						<div className="flex justify-between items-center">
							<Typography variant="h3">Acompte demandé</Typography>
							{(acompte.percent ?? 0) > 30 && (
								<Badge variant="destructiveGlass">
									Supérieur au plafond de 30%
								</Badge>
							)}
						</div>
						<Typography variant="p">
							{acompte.percent != null && (
								<span className="font-semibold">{acompte.percent}%</span>
							)}
							{acompte.montant != null && (
								<span className="text-muted-foreground">
									{" "}
									— {acompte.montant.toLocaleString("fr-FR")} € TTC à verser à
									la commande
								</span>
							)}
						</Typography>
						{acompte.echeances && acompte.echeances.length > 1 && (
							<List
								className="mt-2"
								items={acompte.echeances.map((e, i) => (
									<Typography key={i} variant="sm" color="muted">
										{e}
									</Typography>
								))}
							/>
						)}
					</Callout>
				)}

				{/* Remise */}
				{hasRemise && (
					<Callout
						variant="minimal"
						icon={Tag}
						iconVariant={(remise.percent ?? 0) > 30 ? "error" : "success"}
					>
						<div className="flex justify-between items-center">
							<Typography variant="h3">Remise commerciale</Typography>
							{(remise.percent ?? 0) > 30 && (
								<Badge variant="destructiveGlass">
									Remise anormalement élevée
								</Badge>
							)}
						</div>
						<Typography variant="p">
							{remise.percent != null && (
								<span className="font-semibold">−{remise.percent}%</span>
							)}
							{remise.montant != null && (
								<span className="text-muted-foreground">
									{" "}
									— {remise.montant.toLocaleString("fr-FR")} € HT
								</span>
							)}
						</Typography>
						{remise.motif && (
							<Typography variant="sm" color="muted" className="mt-1">
								{remise.motif}
							</Typography>
						)}
					</Callout>
				)}

				{/* Incohérences détectées */}
				{incoherences.length > 0 && (
					<Callout variant="minimal" icon={AlertCircle} iconVariant="error">
						<Typography variant="h3">Incohérences détectées</Typography>
						<List
							className="mt-2"
							items={incoherences.map((inc, i) => (
								<Typography key={i} variant="sm">
									{inc}
								</Typography>
							))}
						/>
					</Callout>
				)}
			</div>
		</AnalysisActionCard>
	);
}
