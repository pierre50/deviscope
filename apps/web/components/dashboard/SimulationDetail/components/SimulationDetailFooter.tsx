"use client";

import { ClipboardCheck, Target } from "lucide-react";
import { Callout } from "@/components/ui/Callout";
import { List } from "@/components/ui/List";
import { Typography } from "@/components/ui/Typography";
import { AnalysisActionCard } from "../../AnalysisActionCard";
import type { ReliabilityInfo } from "../SimulationDetail.types";

interface SimulationDetailFooterProps {
	reliability?: ReliabilityInfo;
}

export function SimulationDetailFooter({
	reliability,
}: SimulationDetailFooterProps) {
	// Si pas de facteurs limitants, on n'affiche pas de bloc inutile
	if (!reliability?.facteursLimitants?.length) return null;

	return (
		<AnalysisActionCard
			title="Note de l'expert AI"
			icon={Target}
			variant="neutral"
		>
			<div className="grid grid-cols-1 md:grid-cols-2 gap-8">
				{/* Bloc Limites de l'analyse (Dynamique !) */}
				<div>
					<Typography variant="p" className="mb-4 block">
						Limites de précision
					</Typography>
					<List items={reliability.facteursLimitants} size="sm" />
				</div>

				{/* Bloc Recommandation métier */}
				<Callout variant="muted">
					<Typography variant="p" bold>
						Conseil Deviscope
					</Typography>
					<Typography variant="p" italic>
						Cette simulation constitue une base de négociation. Nous vous
						recommandons d'utiliser notre outil de comparaison dès réception de
						vos premiers devis pour affiner ce budget.
					</Typography>
				</Callout>
			</div>
		</AnalysisActionCard>
	);
}
