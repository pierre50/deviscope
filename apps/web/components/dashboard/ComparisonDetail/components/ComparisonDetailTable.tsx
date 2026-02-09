"use client";

import { BarChart3 } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { AnalysisActionCard } from "../../AnalysisActionCard";
import { AnalysisTableTemplate } from "../../AnalysisTableTemplate";
import type { ComparisonRow } from "../ComparisonDetail.types";

interface ComparisonDetailTableProps {
	tableauComparatif: ComparisonRow[];
	colonnesDevis: string[]; // Les noms des entreprises/devisId
}

export function ComparisonDetailTable({
	tableauComparatif,
	colonnesDevis,
}: ComparisonDetailTableProps) {
	if (!tableauComparatif.length) return null;

	return (
		<AnalysisActionCard
			noPadding
			title="Tableau comparatif détaillé"
			icon={<BarChart3 className="h-5 w-5 text-slate-400" />}
			footer={
				<p className="text-[10px] text-slate-400 italic text-center leading-relaxed">
					Les montants sont exprimés en Euros HT. Les écarts sont calculés par
					rapport à la moyenne du marché.
				</p>
			}
		>
			<AnalysisTableTemplate
				headers={["Poste", ...colonnesDevis, "Écart"]}
				rows={tableauComparatif.map((row, i) => {
					const hasAlerte = !!row.alerte;
					return (
						<tr
							key={i}
							className={`group transition-colors ${
								hasAlerte ? "bg-red-50/40" : "hover:bg-slate-50/50"
							}`}
						>
							{/* Poste - Alignement gauche avec padding compensé */}
							<td className="p-4 pl-10 font-bold text-slate-700 text-xs">
								{row.poste}
							</td>

							{/* Valeurs dynamiques */}
							{colonnesDevis.map((col) => (
								<td
									key={col}
									className="p-4 text-center font-medium text-slate-600"
								>
									{row[col] ? `${row[col].toLocaleString("fr-FR")} €` : "—"}
								</td>
							))}

							{/* Écart - Alignement droite avec padding compensé */}
							<td className="p-4 pr-10 text-right">
								<div className="flex flex-col items-end">
									<span
										className={`font-black text-xs ${
											hasAlerte ? "text-red-600" : "text-slate-900"
										}`}
									>
										{row.ecartMax || "—"}
									</span>
									{row.alerte && <Badge variant="destructive">Anomalie</Badge>}
								</div>
							</td>
						</tr>
					);
				})}
			/>
		</AnalysisActionCard>
	);
}
