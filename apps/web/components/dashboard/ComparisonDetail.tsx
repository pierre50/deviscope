"use client";

import {
	AlertTriangle,
	FileText,
	ListChecks,
	ShieldAlert,
	ShieldCheck,
	TrendingUp,
} from "lucide-react";
import { CircularGauge } from "../ui/CircularGauge";
import { StatusBadge } from "../ui/StatusBadge";

interface ComparisonDetailProps {
	analysis?: {
		data?: {
			syntheseExecutive?: string;
			nextSteps?: string[];
			classementFinal?: {
				rang: number;
				note: number;
				devis: string;
				justification: string;
			}[];
			alertesCritiques?: {
				type: string;
				gravite: string;
				description: string;
				devisConcerne: string;
			}[];
			analyseParDevis?: {
				devisId: string;
				entreprise: string;
				totalHt: number;
				totalTtc: number;
				noteGlobale: number;
				conformite: {
					delais: boolean;
					garanties: boolean;
					assurances: boolean;
					mentionsLegales: boolean;
				};
				pointsForts?: string[];
				pointsFaibles?: string[];
			}[];
			tableauComparatif?: {
				poste: string;
				devis1?: string;
				devis2?: string;
				devis3?: string;
				devis4?: string;
				ecartMax?: string;
				alerte?: string;
			}[];
			recommandationFinale?: {
				devisRecommande?: string;
				raisons?: string[];
				conditions?: string[];
				alternatives?: string;
			};
		};
	};
}

const safe = <T,>(v: T | undefined | null, fallback: T): T =>
	v === undefined || v === null ? fallback : v;

export function ComparisonDetail({ analysis }: ComparisonDetailProps) {
	const data = analysis?.data;

	if (!data) {
		return (
			<div className="max-w-4xl mx-auto p-12 text-center text-slate-500">
				<AlertTriangle className="mx-auto mb-4 h-10 w-10 text-amber-500" />
				<p className="font-semibold">Aucune donnée de comparaison disponible</p>
				<p className="text-sm">Impossible d’effectuer la comparaison.</p>
			</div>
		);
	}

	return (
		<div className="max-w-6xl mx-auto space-y-6 p-6 bg-slate-50">
			{/* HEADER */}
			<div className="bg-gradient-to-br from-primary to-purple-700 rounded-md p-8 text-white shadow-xl">
				<div className="flex flex-col md:flex-row items-center justify-between gap-6">
					<div className="flex-1">
						<div className="flex items-center gap-2 mb-2">
							<ShieldCheck className="h-6 w-6" />
							<h1 className="text-2xl font-black">Comparaison de devis</h1>
						</div>
						<p className="text-indigo-100 text-sm">
							Analyse multicritère : prix, conformité, risques et qualité
						</p>
					</div>
					{data.classementFinal?.[0] && (
						<CircularGauge
							score={safe(data.classementFinal[0].note, 0) * 10}
							size="lg"
						/>
					)}
				</div>
			</div>

			{/* SYNTHESE */}
			<div className="bg-white rounded-md p-6 shadow-sm border border-slate-200">
				<h2 className="font-bold text-lg mb-2 text-slate-800">
					Synthèse exécutive
				</h2>
				<p className="text-slate-600 leading-relaxed">
					{data.syntheseExecutive || "Aucune synthèse disponible."}
				</p>
			</div>

			{/* CLASSEMENT */}
			{data.classementFinal?.length > 0 && (
				<div className="bg-white rounded-md p-6 shadow-sm border border-slate-200">
					<h3 className="font-bold flex items-center gap-2 text-slate-800 mb-4">
						<TrendingUp className="h-5 w-5 text-emerald-600" />
						Classement final
					</h3>

					<div className="space-y-3">
						{data.classementFinal.map((c) => (
							<div
								key={c.rang}
								className="flex items-center justify-between bg-slate-50 rounded-xl p-4"
							>
								<div>
									<p className="font-semibold text-slate-800">
										#{c.rang} — {c.devis}
									</p>
									<p className="text-xs text-slate-500">{c.justification}</p>
								</div>
								<CircularGauge score={c.note * 10} size="sm" />
							</div>
						))}
					</div>
				</div>
			)}

			{/* ALERTES */}
			{data.alertesCritiques?.length > 0 && (
				<div className="bg-red-50 border-2 border-red-200 rounded-md p-6">
					<h3 className="font-bold flex items-center gap-2 text-red-800 mb-4">
						<ShieldAlert className="h-5 w-5" />
						Alertes critiques ({data.alertesCritiques.length})
					</h3>

					<div className="space-y-2">
						{data.alertesCritiques.map((a, i) => (
							<div
								key={i}
								className="flex items-start gap-3 bg-white/60 p-3 rounded-xl"
							>
								<AlertTriangle className="h-4 w-4 text-red-600 mt-0.5" />
								<div>
									<p className="text-sm font-semibold text-red-900">
										{a.devisConcerne}
									</p>
									<p className="text-xs text-red-800">{a.description}</p>
								</div>
							</div>
						))}
					</div>
				</div>
			)}

			{/* ANALYSE PAR DEVIS */}
			{data.analyseParDevis?.length > 0 && (
				<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
					{data.analyseParDevis.map((d) => (
						<div
							key={d.devisId}
							className="bg-white rounded-md p-6 shadow-sm border border-slate-200 space-y-4"
						>
							<div className="flex items-center justify-between">
								<div>
									<h3 className="font-bold text-slate-800">
										{d.entreprise || d.devisId}
									</h3>
									<p className="text-xs text-slate-500">{d.devisId}</p>
								</div>
								<CircularGauge score={d.noteGlobale * 10} size="sm" />
							</div>

							<div className="grid grid-cols-2 gap-3">
								<div className="bg-slate-50 p-3 rounded-xl text-center">
									<p className="text-xs text-slate-500">Total HT</p>
									<p className="font-bold text-slate-800">
										{safe(d.totalHt, 0).toLocaleString("fr-FR")} €
									</p>
								</div>
								<div className="bg-slate-50 p-3 rounded-xl text-center">
									<p className="text-xs text-slate-500">Total TTC</p>
									<p className="font-bold text-slate-800">
										{safe(d.totalTtc, 0).toLocaleString("fr-FR")} €
									</p>
								</div>
							</div>

							<div className="flex flex-wrap gap-2">
								<StatusBadge
									status={d.conformite?.assurances}
									label="Assurance"
								/>
								<StatusBadge
									status={d.conformite?.garanties}
									label="Garantie"
								/>
								<StatusBadge
									status={d.conformite?.mentionsLegales}
									label="Mentions"
								/>
								<StatusBadge status={d.conformite?.delais} label="Délais" />
							</div>

							{d.pointsForts?.length > 0 && (
								<div className="text-sm text-emerald-800">
									<ul className="list-disc list-inside space-y-1">
										{d.pointsForts.map((p, i) => (
											<li key={i}>{p}</li>
										))}
									</ul>
								</div>
							)}

							{d.pointsFaibles?.length > 0 && (
								<div className="text-sm text-red-800">
									<ul className="list-disc list-inside space-y-1">
										{d.pointsFaibles.map((p, i) => (
											<li key={i}>{p}</li>
										))}
									</ul>
								</div>
							)}
						</div>
					))}
				</div>
			)}

			{/* TABLEAU COMPARATIF */}
			{data.tableauComparatif?.length > 0 && (
				<div className="bg-white rounded-md p-6 shadow-sm border border-slate-200">
					<h3 className="font-bold flex items-center gap-2 text-slate-800 mb-4">
						<FileText className="h-5 w-5 text-primary" />
						Tableau comparatif
					</h3>

					<div className="overflow-x-auto">
						<table className="w-full text-sm">
							<thead className="bg-slate-50 border-b-2 border-slate-200">
								<tr>
									<th className="text-left p-3">Poste</th>
									<th className="text-center p-3">D1</th>
									<th className="text-center p-3">D2</th>
									<th className="text-center p-3">D3</th>
									<th className="text-center p-3">D4</th>
									<th className="text-right p-3">Écart</th>
								</tr>
							</thead>
							<tbody className="divide-y">
								{data.tableauComparatif.map((r, i) => (
									<tr key={i}>
										<td className="p-3">{r.poste}</td>
										<td className="p-3 text-center">{r.devis1 || "—"}</td>
										<td className="p-3 text-center">{r.devis2 || "—"}</td>
										<td className="p-3 text-center">{r.devis3 || "—"}</td>
										<td className="p-3 text-center">{r.devis4 || "—"}</td>
										<td className="p-3 text-right font-semibold">
											{r.ecartMax || "—"}
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				</div>
			)}

			{/* RECOMMANDATION */}
			{data.recommandationFinale && (
				<div className="bg-emerald-50 border-2 border-emerald-200 rounded-md p-6">
					<h3 className="font-bold flex items-center gap-2 text-emerald-800 mb-4">
						<ListChecks className="h-5 w-5" />
						Recommandation finale — {data.recommandationFinale.devisRecommande}
					</h3>

					<div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
						<div>
							<p className="font-semibold mb-1">Raisons</p>
							<ul className="list-disc list-inside space-y-1">
								{data.recommandationFinale.raisons?.map((r, i) => (
									<li key={i}>{r}</li>
								))}
							</ul>
						</div>

						<div>
							<p className="font-semibold mb-1">Conditions</p>
							<ul className="list-disc list-inside space-y-1">
								{data.recommandationFinale.conditions?.map((c, i) => (
									<li key={i}>{c}</li>
								))}
							</ul>
						</div>
					</div>

					{data.recommandationFinale.alternatives && (
						<p className="mt-4 text-sm italic text-emerald-900">
							Alternative : {data.recommandationFinale.alternatives}
						</p>
					)}
				</div>
			)}
		</div>
	);
}
