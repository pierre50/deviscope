"use client";

import {
	AlertTriangle,
	Award,
	FileText,
	ListChecks,
	ShieldAlert,
	ShieldCheck,
	TrendingUp,
} from "lucide-react";
import { CircularGauge } from "../ui/CircularGauge";
import { StatusBadge } from "../ui/StatusBadge";

type AnalysisComparisonData = {
	syntheseExecutive?: string;
	nextSteps?: string[];
	classementFinal?: Array<{
		rang: number;
		note: number;
		devis: string;
		justification: string;
	}>;
	alertesCritiques?: Array<{
		type: string;
		gravite: string;
		description: string;
		devisConcerne: string;
		montantImpacte?: string;
		recommandation?: string;
	}>;
	ecartVsSimulation: any;
	analyseParDevis?: Array<{
		devisId: string;
		entreprise?: string;
		totalHt: number;
		totalTtc: number;
		noteGlobale: number;
		conformite?: {
			delais?: boolean;
			garanties?: boolean;
			assurances?: boolean;
			mentionsLegales?: boolean;
		};
		pointsForts?: string[];
		pointsFaibles?: string[];
	}>;
	tableauComparatif?: Array<{
		poste: string;
		[key: string]: any;
		ecartMax?: string;
		alerte?: string;
	}>;
	recommandationFinale?: {
		devisRecommande?: string;
		raisons?: string[];
		conditions?: string[];
		alternatives?: string;
	};
};
interface ComparisonDetailProps {
	analysis?: {
		data?: AnalysisComparisonData;
	};
}

export function ComparisonDetail({ analysis }: ComparisonDetailProps) {
	const data = (analysis?.data ?? {}) as AnalysisComparisonData;
	const classementFinal = data.classementFinal ?? [];
	const alertesCritiques = data.alertesCritiques ?? [];
	const analyseParDevis = data.analyseParDevis ?? [];
	const tableauComparatif = data.tableauComparatif ?? [];
	const recommandationFinale = data.recommandationFinale;
	const topDevis = classementFinal[0];

	const colonnesDevis = tableauComparatif?.[0]
		? Object.keys(tableauComparatif[0]).filter(
				(k) => !["poste", "ecartMax", "alerte"].includes(k),
			)
		: [];

	if (!analysis?.data) {
		return (
			<div className="max-w-4xl mx-auto p-12 text-center text-slate-500">
				<AlertTriangle className="mx-auto mb-4 h-10 w-10 text-amber-500" />
				<p className="font-semibold text-lg">
					Aucune donnée de comparaison disponible
				</p>
				<p className="text-sm mt-2">
					Veuillez analyser au moins 2 devis pour effectuer une comparaison.
				</p>
			</div>
		);
	}

	return (
		<div className="max-w-6xl mx-auto space-y-6 p-6 bg-slate-50">
			{/* HEADER */}
			<div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-3xl p-8 text-white shadow-xl">
				<div className="flex flex-col md:flex-row items-center justify-between gap-6">
					<div className="flex-1">
						<div className="flex items-center gap-2 mb-2">
							<ShieldCheck className="h-6 w-6" />
							<h1 className="text-2xl font-black">Comparaison de devis</h1>
						</div>
						<p className="text-indigo-100 text-sm mb-2">
							Analyse multicritère : prix, conformité, risques et qualité
						</p>
						{analyseParDevis.length > 0 && (
							<p className="text-xs text-indigo-200">
								{analyseParDevis.length} devis analysé
								{analyseParDevis.length > 1 ? "s" : ""}
							</p>
						)}
					</div>
					{topDevis && (
						<div className="text-center">
							<p className="text-xs text-indigo-200 mb-2">Meilleur score</p>
							<CircularGauge score={topDevis.note * 10} size="lg" />
						</div>
					)}
				</div>
			</div>

			{/* SYNTHESE */}
			{data.syntheseExecutive && (
				<div className="bg-white rounded-[var(--radius)] p-6 shadow-sm border border-slate-200">
					<div className="flex items-start gap-3">
						<div className="p-2 rounded-[var(--radius)] bg-indigo-50">
							<FileText className="h-5 w-5 text-indigo-600" />
						</div>
						<div className="flex-1">
							<h2 className="font-bold text-lg mb-2 text-slate-800">
								Synthèse exécutive
							</h2>
							<p className="text-slate-600 leading-relaxed">
								{data.syntheseExecutive}
							</p>
						</div>
					</div>
				</div>
			)}

			{/* COMPARAISON VS SIMULATION */}
			{data.ecartVsSimulation && (
				<div className="bg-gradient-to-br from-blue-50 to-cyan-50 border-2 border-blue-300 rounded-[var(--radius)] p-6">
					<h3 className="font-bold flex items-center gap-2 text-blue-800 mb-4">
						<TrendingUp className="h-5 w-5" />
						Comparaison avec la simulation estimée
					</h3>

					<div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
						<div className="bg-white rounded-[var(--radius)] p-4 text-center">
							<p className="text-xs text-blue-600 font-bold mb-1">
								Estimation IA
							</p>
							<p className="text-2xl font-black text-blue-900">
								{parseFloat(
									data.ecartVsSimulation.simulationEstimee,
								).toLocaleString("fr-FR")}{" "}
								€
							</p>
							<p className="text-[10px] text-slate-500 mt-1">
								Fourchette: {data.ecartVsSimulation.fourchetteSimulation}
							</p>
						</div>

						<div className="bg-white rounded-[var(--radius)] p-4 text-center">
							<p className="text-xs text-emerald-600 font-bold mb-1">
								Devis le plus proche
							</p>
							<p className="text-lg font-black text-emerald-900">
								{data.ecartVsSimulation.devisLePlusProche}
							</p>
							<p className="text-[10px] text-slate-500 mt-1">
								Variance: {data.ecartVsSimulation.ecartMoyen}%
							</p>
						</div>

						<div className="bg-white rounded-[var(--radius)] p-4">
							<p className="text-xs text-slate-600 font-bold mb-2">
								Conformité des devis
							</p>
							<div className="space-y-1 text-xs">
								{data.ecartVsSimulation.devisConformes?.length > 0 && (
									<p className="text-emerald-700">
										✓ {data.ecartVsSimulation.devisConformes.length} conforme(s)
										(±20%)
									</p>
								)}
								{data.ecartVsSimulation.devisDivergents?.length > 0 && (
									<p className="text-amber-700">
										⚠️ {data.ecartVsSimulation.devisDivergents.length}{" "}
										divergent(s)
									</p>
								)}
							</div>
						</div>
					</div>

					{/* Devis conformes */}
					{data.ecartVsSimulation.devisConformes?.length > 0 && (
						<div className="mb-4">
							<p className="text-sm font-bold text-emerald-800 mb-2">
								✓ Devis conformes à l'estimation
							</p>
							<div className="space-y-2">
								{data.ecartVsSimulation.devisConformes.map(
									(devis: any, i: number) => (
										<div
											key={i}
											className="bg-white/60 p-3 rounded-[var(--radius)] text-sm"
										>
											<div className="flex justify-between items-center">
												<span className="font-semibold text-slate-800">
													{devis.entreprise}
												</span>
												<span className="text-emerald-600 font-bold">
													{devis.ecart > 0 ? "+" : ""}
													{devis.ecart}%
												</span>
											</div>
											<p className="text-xs text-slate-600 mt-1">
												{devis.justification}
											</p>
										</div>
									),
								)}
							</div>
						</div>
					)}

					{/* Devis divergents */}
					{data.ecartVsSimulation.devisDivergents?.length > 0 && (
						<div>
							<p className="text-sm font-bold text-amber-800 mb-2">
								⚠️ Devis divergents
							</p>
							<div className="space-y-2">
								{data.ecartVsSimulation.devisDivergents.map(
									(devis: any, i: number) => (
										<div
											key={i}
											className={`p-3 rounded-[var(--radius)] text-sm ${
												devis.alerte
													? "bg-red-100 border border-red-300"
													: "bg-white/60"
											}`}
										>
											<div className="flex justify-between items-center">
												<span className="font-semibold text-slate-800">
													{devis.entreprise}
												</span>
												<span
													className={`font-bold ${
														devis.ecart > 0 ? "text-rose-600" : "text-blue-600"
													}`}
												>
													{devis.ecart > 0 ? "+" : ""}
													{devis.ecart}%
												</span>
											</div>
											<p className="text-xs text-slate-600 mt-1">
												{devis.raison}
											</p>
										</div>
									),
								)}
							</div>
						</div>
					)}
				</div>
			)}
			{alertesCritiques.length > 0 && (
				<div className="bg-red-50 border-2 border-red-200 rounded-[var(--radius)] p-6">
					<h3 className="font-bold flex items-center gap-2 text-red-800 mb-4">
						<ShieldAlert className="h-5 w-5" />
						Alertes critiques ({alertesCritiques.length})
					</h3>

					<div className="space-y-3">
						{alertesCritiques.map((alerte, i) => (
							<div
								key={i}
								className="flex items-start gap-3 bg-white/60 backdrop-blur-sm p-4 rounded-[var(--radius)]"
							>
								<AlertTriangle className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
								<div className="flex-1">
									<div className="flex items-center justify-between mb-1">
										<p className="text-sm font-bold text-red-900">
											{alerte.devisConcerne}
										</p>
										<span
											className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${
												alerte.gravite === "haute"
													? "bg-red-200 text-red-800"
													: alerte.gravite === "moyenne"
														? "bg-orange-200 text-orange-800"
														: "bg-yellow-200 text-yellow-800"
											}`}
										>
											{alerte.gravite}
										</span>
									</div>
									<p className="text-xs text-red-800 mb-2">
										{alerte.description}
									</p>
									{alerte.montantImpacte && (
										<p className="text-xs text-red-700 font-semibold mb-1">
											💰 Montant impacté: {alerte.montantImpacte}
										</p>
									)}
									{alerte.recommandation && (
										<p className="text-xs text-red-700 italic">
											→ {alerte.recommandation}
										</p>
									)}
								</div>
							</div>
						))}
					</div>
				</div>
			)}

			{/* CLASSEMENT */}
			{classementFinal.length > 0 && (
				<div className="bg-white rounded-[var(--radius)] p-6 shadow-sm border border-slate-200">
					<h3 className="font-bold flex items-center gap-2 text-slate-800 mb-4">
						<Award className="h-5 w-5 text-amber-500" />
						Classement final
					</h3>

					<div className="space-y-3">
						{classementFinal.map((item, index) => {
							const isWinner = item.rang === 1;
							return (
								<div
									key={item.rang}
									className={`flex items-center justify-between rounded-[var(--radius)] p-4 transition-all ${
										isWinner
											? "bg-gradient-to-r from-amber-50 to-yellow-50 border-2 border-amber-300 shadow-md"
											: "bg-slate-50 border border-slate-200"
									}`}
								>
									<div className="flex items-center gap-4 flex-1">
										<div
											className={`flex items-center justify-center w-10 h-10 rounded-full font-black text-lg ${
												isWinner
													? "bg-amber-500 text-white"
													: item.rang === 2
														? "bg-slate-300 text-slate-700"
														: item.rang === 3
															? "bg-orange-300 text-orange-800"
															: "bg-slate-200 text-slate-600"
											}`}
										>
											{item.rang}
										</div>
										<div className="flex-1">
											<p
												className={`font-semibold ${
													isWinner ? "text-amber-900 text-lg" : "text-slate-800"
												}`}
											>
												{item.devis}
												{isWinner && <span className="ml-2 text-xs">🏆</span>}
											</p>
											<p className="text-xs text-slate-600 mt-1">
												{item.justification}
											</p>
										</div>
									</div>
									<CircularGauge score={item.note * 10} size="sm" />
								</div>
							);
						})}
					</div>
				</div>
			)}

			{/* ANALYSE PAR DEVIS */}
			{analyseParDevis.length > 0 && (
				<div className="space-y-4">
					<h3 className="font-bold text-lg text-slate-800">
						Analyse détaillée par devis
					</h3>
					<div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
						{analyseParDevis.map((devis, index) => {
							const rang = classementFinal.find(
								(c) => c.devis === (devis.entreprise || devis.devisId),
							)?.rang;
							return (
								<div
									key={devis.devisId}
									className="bg-white rounded-[var(--radius)] p-5 shadow-sm border border-slate-200 hover:shadow-md transition-shadow"
								>
									<div className="flex items-start justify-between mb-4">
										<div className="flex-1">
											<div className="flex items-center gap-2 mb-1">
												<h4 className="font-bold text-slate-800">
													{devis.entreprise || devis.devisId}
												</h4>
												{rang && (
													<span
														className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
															rang === 1
																? "bg-amber-100 text-amber-700"
																: rang === 2
																	? "bg-slate-200 text-slate-700"
																	: "bg-orange-100 text-orange-700"
														}`}
													>
														#{rang}
													</span>
												)}
											</div>
											<p className="text-xs text-slate-500">{devis.devisId}</p>
										</div>
										<CircularGauge score={devis.noteGlobale * 10} size="sm" />
									</div>

									<div className="grid grid-cols-2 gap-3 mb-4">
										<div className="bg-slate-50 p-3 rounded-[var(--radius)] text-center">
											<p className="text-xs text-slate-500 mb-1">Total HT</p>
											<p className="font-bold text-slate-800">
												{devis.totalHt.toLocaleString("fr-FR")} €
											</p>
										</div>
										<div className="bg-indigo-50 p-3 rounded-[var(--radius)] text-center">
											<p className="text-xs text-indigo-600 mb-1">Total TTC</p>
											<p className="font-bold text-indigo-900">
												{devis.totalTtc.toLocaleString("fr-FR")} €
											</p>
										</div>
									</div>

									{devis.conformite && (
										<div className="flex flex-wrap gap-1.5 mb-4">
											<StatusBadge
												status={devis.conformite.assurances}
												label="Assurance"
											/>
											<StatusBadge
												status={devis.conformite.garanties}
												label="Garantie"
											/>
											<StatusBadge
												status={devis.conformite.mentionsLegales}
												label="Mentions"
											/>
											<StatusBadge
												status={devis.conformite.delais}
												label="Délais"
											/>
										</div>
									)}

									{devis.pointsForts && devis.pointsForts.length > 0 && (
										<div className="mb-3">
											<p className="text-xs font-bold text-emerald-700 mb-1">
												Points forts
											</p>
											<ul className="space-y-1">
												{devis.pointsForts.map((point, i) => (
													<li
														key={i}
														className="flex items-start gap-2 text-xs text-emerald-800"
													>
														<span className="text-emerald-500 mt-0.5">✓</span>
														<span>{point}</span>
													</li>
												))}
											</ul>
										</div>
									)}

									{devis.pointsFaibles && devis.pointsFaibles.length > 0 && (
										<div>
											<p className="text-xs font-bold text-red-700 mb-1">
												Points faibles
											</p>
											<ul className="space-y-1">
												{devis.pointsFaibles.map((point, i) => (
													<li
														key={i}
														className="flex items-start gap-2 text-xs text-red-800"
													>
														<span className="text-red-500 mt-0.5">✗</span>
														<span>{point}</span>
													</li>
												))}
											</ul>
										</div>
									)}
								</div>
							);
						})}
					</div>
				</div>
			)}

			{/* TABLEAU COMPARATIF - DYNAMIQUE */}
			{tableauComparatif.length > 0 && (
				<div className="bg-white rounded-[var(--radius)] p-6 shadow-sm border border-slate-200">
					<h3 className="font-bold flex items-center gap-2 text-slate-800 mb-4">
						<FileText className="h-5 w-5 text-indigo-500" />
						Tableau comparatif détaillé
					</h3>

					<div className="overflow-x-auto">
						<table className="w-full text-sm">
							<thead className="bg-slate-50 border-b-2 border-slate-200">
								<tr>
									<th className="text-left p-3 font-semibold text-slate-600">
										Poste
									</th>
									{colonnesDevis.map((col) => (
										<th
											key={col}
											className="text-center p-3 font-semibold text-slate-600"
										>
											{col}
										</th>
									))}
									<th className="text-right p-3 font-semibold text-slate-600">
										Écart max
									</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-slate-100">
								{tableauComparatif.map((row, i) => (
									<tr key={i} className="hover:bg-slate-50 transition-colors">
										<td className="p-3 font-medium text-slate-800">
											{row.poste}
										</td>
										{colonnesDevis.map((col) => (
											<td key={col} className="p-3 text-center text-slate-600">
												{row[col] || "—"}
											</td>
										))}
										<td className="p-3 text-right">
											<span
												className={`font-semibold ${
													row.alerte ? "text-red-600" : "text-slate-700"
												}`}
											>
												{row.ecartMax || "—"}
											</span>
											{row.alerte && (
												<p className="text-[10px] text-red-500 mt-1">
													{row.alerte}
												</p>
											)}
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				</div>
			)}

			{/* RECOMMANDATION FINALE */}
			{recommandationFinale?.devisRecommande && (
				<div className="bg-gradient-to-br from-emerald-50 to-green-50 border-2 border-emerald-300 rounded-[var(--radius)] p-6 shadow-md">
					<h3 className="font-bold flex items-center gap-2 text-emerald-800 mb-4">
						<ListChecks className="h-5 w-5" />
						Notre recommandation : {recommandationFinale.devisRecommande}
					</h3>

					<div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm mb-4">
						{recommandationFinale.raisons &&
							recommandationFinale.raisons.length > 0 && (
								<div>
									<p className="font-semibold text-emerald-900 mb-2">
										✓ Pourquoi ce choix ?
									</p>
									<ul className="space-y-1.5">
										{recommandationFinale.raisons.map((raison, i) => (
											<li
												key={i}
												className="flex items-start gap-2 text-emerald-800"
											>
												<span className="text-emerald-500 mt-0.5">•</span>
												<span>{raison}</span>
											</li>
										))}
									</ul>
								</div>
							)}

						{recommandationFinale.conditions &&
							recommandationFinale.conditions.length > 0 && (
								<div>
									<p className="font-semibold text-amber-900 mb-2">
										⚠️ Conditions à respecter
									</p>
									<ul className="space-y-1.5">
										{recommandationFinale.conditions.map((condition, i) => (
											<li
												key={i}
												className="flex items-start gap-2 text-amber-800"
											>
												<span className="text-amber-500 mt-0.5">•</span>
												<span>{condition}</span>
											</li>
										))}
									</ul>
								</div>
							)}
					</div>

					{recommandationFinale.alternatives && (
						<div className="p-4 bg-white/60 rounded-[var(--radius)]">
							<p className="text-sm font-semibold text-slate-700 mb-1">
								Plan B
							</p>
							<p className="text-sm text-slate-600">
								{recommandationFinale.alternatives}
							</p>
						</div>
					)}
				</div>
			)}

			{/* PROCHAINES ÉTAPES */}
			{data.nextSteps && data.nextSteps.length > 0 && (
				<div className="bg-blue-50 border-2 border-blue-200 rounded-[var(--radius)] p-6">
					<h3 className="font-bold flex items-center gap-2 text-blue-800 mb-4">
						<TrendingUp className="h-5 w-5" />
						Prochaines étapes recommandées
					</h3>
					<ol className="space-y-2">
						{data.nextSteps.map((step, i) => (
							<li key={i} className="flex items-start gap-3">
								<span className="flex-shrink-0 w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs font-bold">
									{i + 1}
								</span>
								<span className="text-sm text-blue-900 pt-0.5">{step}</span>
							</li>
						))}
					</ol>
				</div>
			)}
		</div>
	);
}
