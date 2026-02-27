"use client";

import type { SimulationAnalysis } from "@deviscope/shared";
import { Callout } from "@/components/ui/Callout";
import { List } from "@/components/ui/List";
import { Typography } from "@/components/ui/Typography";
import { AnalysisActionCard } from "../../AnalysisActionCard";

interface SimulationDetailFooterProps {
	reliability?: SimulationAnalysis.ReliabilityInfo;
}

export function SimulationDetailFooter({
	reliability,
}: SimulationDetailFooterProps) {
	if (!reliability?.facteursLimitants?.length) return null;

	return (
		<AnalysisActionCard title="Note de l'expert AI">
			<div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
				<div>
					<Typography variant="p" className="mb-4 block">
						Limites de précision
					</Typography>
					<List items={reliability.facteursLimitants} size="sm" />
				</div>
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
