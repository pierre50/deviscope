"use client";

import { CircularGauge } from "components/ui/CircularGauge";
import { Award } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Callout } from "@/components/ui/Callout";
import { IconBox } from "@/components/ui/IconBox";
import { List } from "@/components/ui/List";
import { Typography } from "@/components/ui/Typography";
import { AnalysisActionCard } from "../../AnalysisActionCard";
import type {
	DevisDetailedAnalysis,
	FinalRanking,
} from "../ComparisonDetail.types";

interface ComparisonDetailPodiumProps {
	classementFinal: FinalRanking[];
	analyseParDevis: DevisDetailedAnalysis[];
}

export function ComparisonDetailPodium({
	classementFinal,
	analyseParDevis,
}: ComparisonDetailPodiumProps) {
	if (!classementFinal || classementFinal.length === 0) return null;

	const sortedDevis = [...analyseParDevis].sort((a, b) => {
		const rankA =
			classementFinal.find((c) => c.devis === (a.entreprise || a.devisId))
				?.rang || 99;
		const rankB =
			classementFinal.find((c) => c.devis === (b.entreprise || b.devisId))
				?.rang || 99;
		return rankA - rankB;
	});

	return (
		<AnalysisActionCard title="Classement comparatif" icon={Award} noPadding>
			<div className="divide-y divide-slate-100">
				{classementFinal.map((ranking) => {
					const devis = sortedDevis.find(
						(d) =>
							d.entreprise === ranking.devis || d.devisId === ranking.devis,
					);
					const isWinner = ranking.rang === 1;

					return (
						<div
							key={ranking.rang}
							className={`flex flex-col gap-5 p-6 transition-colors ${
								isWinner ? "bg-slate-50/60" : "hover:bg-slate-50/20"
							}`}
						>
							{/* TOP : Rang + Titre + Score */}
							<div className="flex items-start gap-4">
								{/* Rang */}
								<div className="shrink-0 flex flex-col items-center min-w-[40px]">
									<IconBox
										size="xl"
										rank={ranking.rang}
										variant={isWinner ? "primary" : "muted"}
									/>
								</div>

								{/* Titre + Justification */}
								<div className="flex-1 min-w-0">
									<div className="flex items-center gap-2 mb-2 flex-wrap">
										<Typography variant="p" bold>
											{ranking.devis}
										</Typography>
										{isWinner && (
											<Badge variant="primaryGlass">Recommandé</Badge>
										)}
									</div>
									<Typography variant="p">{ranking.justification}</Typography>
								</div>

								{/* Score */}
								<div className="shrink-0">
									<CircularGauge score={ranking.note * 10} size="sm" />
								</div>
							</div>

							{/* DÉTAILS : Montants + Infos */}
							{devis && (
								<div className="flex flex-col gap-4 pl-12">
									{/* Montants */}
									<div className="grid grid-cols-2 gap-4">
										<Callout variant="muted">
											<Typography variant="p">Total HT</Typography>
											<Typography variant="p" bold>
												{devis.totalHt.toLocaleString("fr-FR")} €
											</Typography>
										</Callout>
										<Callout iconVariant={isWinner ? "primary" : "muted"}>
											<Typography
												variant="p"
												color={isWinner ? "primary" : "default"}
											>
												Total TTC
											</Typography>
											<Typography
												variant="h2"
												color={isWinner ? "primary" : "default"}
											>
												{devis.totalTtc.toLocaleString("fr-FR")} €
											</Typography>
										</Callout>
									</div>

									{/* Points Forts / Faibles */}
									<div className="grid grid-cols-2 gap-4 text-sm">
										<div className="space-y-2">
											<Typography variant="p">Points forts</Typography>
											<List items={devis.pointsForts || []} size="xs" />
										</div>

										<div className="space-y-2">
											<Typography variant="p">Vigilances</Typography>
											<List items={devis.pointsFaibles || []} size="xs" />
										</div>
									</div>
								</div>
							)}
						</div>
					);
				})}
			</div>
		</AnalysisActionCard>
	);
}
