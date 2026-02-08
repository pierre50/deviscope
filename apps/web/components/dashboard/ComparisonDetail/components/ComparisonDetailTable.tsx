"use client";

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
		<div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
			{/* Header de section standardisé */}
			<div className="p-4 border-b border-slate-100 bg-slate-50/50">
				<h2 className="font-bold text-slate-800 flex items-center gap-2">
					Tableau comparatif détaillé
				</h2>
			</div>

			<div className="overflow-x-auto">
				<table className="w-full text-sm border-collapse">
					<thead>
						<tr className="bg-slate-50/50 border-b border-slate-100">
							{" "}
							{/* Mix du style Postes */}
							<th className="text-left p-4 text-[10px] font-bold text-slate-400 uppercase">
								Poste
							</th>
							{colonnesDevis.map((col) => (
								<th
									key={col}
									className="text-center p-4 text-[10px] font-bold text-slate-400 uppercase"
								>
									{col}
								</th>
							))}
							<th className="text-right p-4 text-[10px] font-bold text-slate-400 uppercase">
								Écart
							</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-slate-100">
						{tableauComparatif.map((row, i) => {
							const hasAlerte = !!row.alerte;
							return (
								<tr
									key={i}
									className={`group transition-colors ${
										hasAlerte ? "bg-red-50/20" : "hover:bg-slate-50/50"
									}`}
								>
									{/* Nom du poste */}
									<td className="p-4">
										<p className="font-bold text-slate-700 text-xs">
											{row.poste}
										</p>
									</td>

									{/* Valeurs par devis */}
									{colonnesDevis.map((col) => (
										<td key={col} className="p-4 text-center">
											<span className="text-slate-600 font-medium">
												{row[col]
													? `${row[col].toLocaleString("fr-FR")} €`
													: "—"}
											</span>
										</td>
									))}

									{/* Colonne Écart / Alerte */}
									<td className="p-4 text-right">
										<div className="flex flex-col items-end">
											<span
												className={`font-black text-xs ${
													hasAlerte ? "text-red-600" : "text-slate-900"
												}`}
											>
												{row.ecartMax || "—"}
											</span>
											{row.alerte && (
												<span className="text-[9px] font-bold text-red-500 bg-red-100 px-1.5 py-0.5 rounded mt-1 uppercase tracking-tighter">
													Anomalie
												</span>
											)}
										</div>
									</td>
								</tr>
							);
						})}
					</tbody>
				</table>
			</div>

			{/* Footer informatif très discret */}
			<div className="p-3 bg-slate-50/30 border-t border-slate-100">
				<p className="text-[10px] text-slate-400 italic text-center">
					Les montants indiqués sont exprimés en Euros HT. Les écarts sont
					calculés par rapport à la moyenne du marché.
				</p>
			</div>
		</div>
	);
}
