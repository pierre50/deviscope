"use client";

import {
	AlertTriangle,
	BarChart3,
	Download,
	FileText,
	Info,
	Lightbulb,
	MapPin,
	ShieldCheck,
	TrendingDown,
	TrendingUp,
	Wrench,
} from "lucide-react";
import { useRef } from "react";
import { useReactToPrint } from "react-to-print";
import { Button } from "@/components/ui/Button";
import { CircularGauge } from "@/components/ui/CircularGauge";
import { MarkdownRenderer } from "@/components/ui/MarkdownRenderer";

interface SimulationProps {
	analysis?: {
		id?: string;
		data?: {
			entete?: {
				titreMetier?: string;
				localisationStylisee?: string;
				syntheseProjet?: string;
			};
			expertiseVisuelle?: string;
			devisMarkdown?: string;
			conseilsTechniques?: string[];
			scenariosDecouverte?: Array<{
				risque?: string;
				impact?: string;
				probabilite?: string;
				causeProbable?: string;
				impactBudgetaire?: string;
			}>;
			metreEstime?: {
				surfaceM2?: string;
				lineaireMl?: string;
				volumeM3?: string;
				margePerte?: string;
			};
			chiffrage?: {
				tva?: number;
				totalTtcProbable?: number;
				totalHtProbable?: number;
				fourchetteEstimation?: { min?: number; max?: number };
				detailsGeneraux?: Array<{
					item?: string;
					quantite?: string;
					remarque?: string;
					totalHt?: string;
					fournitures?: string;
					tauxHoraire?: string;
					tempsEstime?: string;
					estimationPaliers?: string;
				}>;
			};
			fiabilite?: {
				indice?: number;
				facteursLimitants?: string[];
			};
		};
		metadata?: {
			domain?: string;
			location?: string;
			analyzedAt?: string;
			confidenceIndex?: number;
		};
		rawAnalysis?: any;
	};
}

export function SimulationDetail({ analysis }: SimulationProps) {
	const printRef = useRef<HTMLDivElement>(null);

	const { data, metadata } = analysis || {};

	const chiffrage = data?.chiffrage ?? {};
	const conseilsTechniques = data?.conseilsTechniques ?? [];
	const scenariosDecouverte = data?.scenariosDecouverte ?? [];
	const metreEstime = data?.metreEstime ?? {};

	const formattedDate = metadata?.analyzedAt
		? new Date(metadata.analyzedAt).toLocaleDateString("fr-FR", {
				day: "numeric",
				month: "short",
				year: "numeric",
			})
		: new Date().toLocaleDateString("fr-FR", {
				day: "numeric",
				month: "short",
				year: "numeric",
			});

	const details = chiffrage.detailsGeneraux ?? [];
	const confidence = metadata?.confidenceIndex ?? 0;

	const handlePrint = useReactToPrint({
		documentTitle: `Simulation_${analysis?.id || "expertise"}`,
	});

	const getConfidenceLabel = (score: number) => {
		if (score >= 0.8)
			return { label: "Haute Précision", color: "text-emerald-400" };
		if (score >= 0.5) return { label: "Indicatif", color: "text-amber-400" };
		return { label: "Exploratoire", color: "text-rose-400" };
	};

	const confidenceStatus = getConfidenceLabel(confidence);

	if (!analysis?.data) {
		return (
			<div className="p-6 text-center text-slate-500">
				<AlertTriangle className="h-8 w-8 mx-auto mb-2 text-amber-500" />
				Données de simulation indisponibles.
			</div>
		);
	}

	return (
		<div
			ref={printRef}
			className="max-w-6xl mx-auto space-y-6 p-6 bg-slate-50 print:bg-white"
		>
			{/* HEADER */}
			<div className="bg-gradient-to-br from-primary to-primary rounded-[var(--radius)] p-8 text-white shadow-xl page-break-inside-avoid print:bg-none print:bg-white print:text-slate-900 print:shadow-none print:border print:border-slate-200">
				<div className="flex flex-col md:flex-row items-start justify-between gap-6">
					<div className="flex-1 space-y-3">
						<div className="space-y-1">
							<div className="flex items-center gap-2 opacity-80">
								<ShieldCheck className="h-4 w-4" />
								<span className="text-[10px] uppercase font-bold tracking-wider">
									Expertise Certifiée • {formattedDate}
								</span>
							</div>
							{/* Titre métier stylisé par l'IA ou titre par défaut */}
							<h1 className="text-3xl font-black tracking-tight leading-none">
								{data?.entete?.titreMetier || "Simulation Budgétaire"}
							</h1>
						</div>

						{/* Synthèse du projet stylisée */}
						<p className="text-primary-foreground/90 text-sm max-w-xl leading-relaxed print:text-slate-600 italic">
							{data?.entete?.syntheseProjet ||
								"Analyse technique et chiffrage estimatif basé sur les éléments fournis."}
						</p>

						<div className="flex flex-wrap gap-3 text-[10px] font-bold uppercase pt-2">
							{/* Badge Catégorie / Domaine */}
							<span className="flex items-center gap-1.5 bg-white/20 px-2.5 py-1 rounded-full border border-white/10 print:bg-slate-100 print:text-slate-700 print:border-slate-200">
								<Wrench className="h-3 w-3" />
								{metadata?.domain || "Expertise"}
							</span>

							{/* Localisation stylisée (ex: Manche 50) */}
							{(data?.entete?.localisationStylisee || metadata?.location) && (
								<span className="flex items-center gap-1.5 bg-white/20 px-2.5 py-1 rounded-full border border-white/10 print:bg-slate-100 print:text-slate-700 print:border-slate-200">
									<MapPin className="h-3 w-3" />
									{data?.entete?.localisationStylisee || metadata?.location}
								</span>
							)}
						</div>
					</div>

					{/* Bloc Fiabilité */}
					<div className="flex flex-col items-center bg-white/10 backdrop-blur-md p-5 rounded-[var(--radius)] border border-white/20 print:bg-white print:border-slate-200 shadow-inner">
						<span className="text-[9px] uppercase font-black mb-3 opacity-80 tracking-widest">
							Indice de Fiabilité
						</span>

						<CircularGauge score={confidence} size="md" showPercentage />

						{/* AJOUT : Le label dynamique */}
						<div
							className={`mt-3 text-[10px] font-bold uppercase tracking-tighter px-2 py-0.5 rounded-full bg-white/10 ${confidenceStatus.color} print:text-slate-600 print:bg-slate-100`}
						>
							{confidenceStatus.label}
						</div>
					</div>
				</div>
			</div>

			{/* TOTALS GRID */}
			<div className="grid grid-cols-1 md:grid-cols-3 gap-4 page-break-inside-avoid">
				<div className="bg-white rounded-[var(--radius)] p-6 shadow-sm border-b-4 border-primary">
					<p className="text-xs font-bold text-slate-400 uppercase mb-1">
						Estimation Probable
					</p>
					<p className="text-3xl font-black text-slate-800">
						{chiffrage.totalTtcProbable?.toLocaleString("fr-FR") ?? "—"} €
					</p>
					<p className="text-xs text-slate-500 mt-1">
						TTC (incluant TVA estimée)
					</p>
				</div>

				<div className="bg-white rounded-[var(--radius)] p-6 shadow-sm border-b-4 border-emerald-400">
					<div className="flex items-center gap-2 text-emerald-600 mb-1">
						<TrendingDown className="h-4 w-4" />
						<span className="text-xs font-bold uppercase">
							Fourchette Basse
						</span>
					</div>
					<p className="text-2xl font-black text-slate-800">
						{chiffrage.fourchetteEstimation?.min?.toLocaleString("fr-FR") ??
							"—"}{" "}
						€
					</p>
				</div>

				<div className="bg-white rounded-[var(--radius)] p-6 shadow-sm border-b-4 border-rose-400">
					<div className="flex items-center gap-2 text-rose-600 mb-1">
						<TrendingUp className="h-4 w-4" />
						<span className="text-xs font-bold uppercase">
							Fourchette Haute
						</span>
					</div>
					<p className="text-2xl font-black text-slate-800">
						{chiffrage.fourchetteEstimation?.max?.toLocaleString("fr-FR") ??
							"—"}{" "}
						€
					</p>
				</div>
			</div>

			{/* TABLEAU */}
			<div className="bg-white rounded-[var(--radius)] shadow-sm border border-slate-200 overflow-hidden page-break-inside-avoid">
				<div className="p-6 border-b border-slate-100 flex justify-between items-center">
					<h3 className="font-bold flex items-center gap-2 text-slate-800">
						<BarChart3 className="h-5 w-5 text-primary" />
						Décomposition des postes techniques
					</h3>
				</div>

				<div className="overflow-x-auto">
					<table className="w-full text-sm">
						<thead>
							<tr className="bg-slate-50 text-slate-500 border-b border-slate-200">
								<th className="text-left p-4 font-semibold">
									Désignation / Quantité
								</th>
								<th className="text-center p-4 font-semibold">Main d'œuvre</th>
								<th className="text-right p-4 font-semibold">Fournitures</th>
								<th className="text-right p-4 font-semibold">Total HT</th>
							</tr>
						</thead>
						<tbody className="divide-y divide-slate-100">
							{details.length > 0 ? (
								details.map((row, i) => (
									<tr key={i} className="hover:bg-slate-50/50">
										<td className="p-4">
											<div className="font-bold text-slate-800">
												{row.item || "—"}
											</div>
											<div className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-2">
												<span className="bg-slate-100 px-1.5 py-0.5 rounded italic">
													Qté: {row.quantite || "—"}
												</span>
												<span>{row.remarque || ""}</span>
											</div>
										</td>
										<td className="p-4 text-center">
											<div className="flex flex-col items-center">
												<span className="text-slate-700 font-medium">
													{row.tempsEstime || "—"}
												</span>
												<span className="text-[10px] text-slate-400">
													{row.tauxHoraire || ""}
												</span>
											</div>
										</td>
										<td className="p-4 text-right text-slate-600 font-medium">
											{row.fournitures || "—"}
										</td>
										<td className="p-4 text-right font-black text-primary">
											{row.totalHt || "—"}
										</td>
									</tr>
								))
							) : (
								<tr>
									<td
										colSpan={4}
										className="p-6 text-center text-slate-400 italic"
									>
										Aucun poste détaillé fourni.
									</td>
								</tr>
							)}
						</tbody>
					</table>
				</div>
			</div>

			{/* RÉCAPITULATIF FINANCIER */}
			<div className="flex justify-end page-break-inside-avoid">
				<div className="w-full md:w-64 space-y-2 bg-white p-4 rounded-[var(--radius)] border border-slate-200 shadow-sm">
					<div className="flex justify-between text-sm">
						<span className="text-slate-500">Total HT</span>
						<span className="font-medium">
							{chiffrage.totalHtProbable?.toLocaleString("fr-FR")} €
						</span>
					</div>
					<div className="flex justify-between text-sm text-primary">
						<span className="text-slate-500 italic">TVA estimée</span>
						<span>+ {chiffrage.tva?.toLocaleString("fr-FR")} €</span>
					</div>
					<div className="border-t pt-2 flex justify-between items-baseline">
						<span className="text-sm font-bold">Total TTC</span>
						<span className="text-xl font-black text-primary">
							{chiffrage.totalTtcProbable?.toLocaleString("fr-FR")} €
						</span>
					</div>
				</div>
			</div>

			{/* SCÉNARIOS */}
			{scenariosDecouverte.length > 0 && (
				<div className="bg-amber-50 border border-amber-200 rounded-[var(--radius)] p-6">
					<h3 className="font-bold flex items-center gap-2 text-amber-800 mb-4">
						<AlertTriangle className="h-5 w-5" />
						Aléas et Scénarios de découverte
					</h3>
					<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
						{scenariosDecouverte.map((s, i) => (
							<div
								key={i}
								className="bg-white rounded-[var(--radius)] p-4 shadow-sm border border-amber-100"
							>
								<div className="flex justify-between mb-2">
									<span className="text-[10px] font-black uppercase text-amber-600 bg-amber-50 px-2 py-0.5 rounded">
										Probabilité {s.probabilite || "—"}
									</span>
									<span className="font-bold text-rose-600 text-sm">
										{s.impactBudgetaire || s.impact || "—"}
									</span>
								</div>
								<p className="text-sm font-bold text-slate-800 mb-1">
									{s.risque || "—"}
								</p>
								<p className="text-xs text-slate-500 leading-tight">
									{s.causeProbable || s.impact || ""}
								</p>
							</div>
						))}
					</div>
				</div>
			)}

			{/* CONSEILS + MÉTRÉS */}
			<div className="grid grid-cols-1 lg:grid-cols-2 gap-6 page-break-inside-avoid">
				<div className="bg-emerald-50 border border-emerald-100 rounded-[var(--radius)] p-6">
					<h3 className="font-bold flex items-center gap-2 text-emerald-800 mb-4">
						<Lightbulb className="h-5 w-5 text-emerald-500" />
						Conseils de l'expert
					</h3>

					{conseilsTechniques.length > 0 ? (
						<ul className="space-y-3">
							{conseilsTechniques.map((c, i) => (
								<li key={i} className="flex gap-3 text-sm text-emerald-900">
									<div className="h-5 w-5 rounded-full bg-emerald-200 flex items-center justify-center text-[10px] font-bold">
										{i + 1}
									</div>
									{c}
								</li>
							))}
						</ul>
					) : (
						<p className="text-sm italic text-emerald-700">
							Aucun conseil spécifique fourni.
						</p>
					)}
				</div>

				<div className="bg-slate-900 text-white rounded-[var(--radius)] p-6 print:bg-none print:bg-white print:text-slate-900 print:shadow-none print:border print:border-slate-200">
					<h3 className="font-bold flex items-center gap-2 text-primary mb-4">
						<BarChart3 className="h-5 w-5" />
						Métrés estimatifs (IA)
					</h3>

					<div className="grid grid-cols-2 gap-4">
						{metreEstime.surfaceM2 && (
							<div className="bg-white/10 p-3 rounded-[var(--radius)]">
								<p className="text-[10px] uppercase text-slate-400 font-bold">
									Surface
								</p>
								<p className="text-lg font-black">{metreEstime.surfaceM2} m²</p>
							</div>
						)}

						{metreEstime.lineaireMl && (
							<div className="bg-white/10 p-3 rounded-[var(--radius)]">
								<p className="text-[10px] uppercase text-slate-400 font-bold">
									Linéaire
								</p>
								<p className="text-lg font-black">
									{metreEstime.lineaireMl} ml
								</p>
							</div>
						)}
					</div>

					{!metreEstime.surfaceM2 && !metreEstime.lineaireMl && (
						<p className="text-xs italic text-slate-400">
							Aucune mesure exploitable détectée.
						</p>
					)}

					<p className="text-[10px] text-slate-400 mt-4 italic flex items-center gap-1">
						<Info className="h-3 w-3" /> Ces mesures sont basées sur l'analyse
						visuelle et peuvent varier de ±15%.
					</p>
				</div>
			</div>

			{/* RAPPORT */}
			<div className="bg-white rounded-[var(--radius)] p-8 border border-slate-200 shadow-sm page-break-inside-avoid">
				<h3 className="font-bold flex items-center gap-2 text-slate-800 mb-6">
					<FileText className="h-5 w-5 text-primary" />
					Rapport de simulation détaillé
				</h3>

				<div className="prose prose-slate prose-sm max-w-none">
					{data?.devisMarkdown ? (
						<MarkdownRenderer content={data.devisMarkdown} />
					) : (
						<p className="italic text-slate-400">
							Aucun rapport détaillé disponible.
						</p>
					)}
				</div>
			</div>

			{/* FOOTER EXPERT */}
			<div className="grid grid-cols-1 md:grid-cols-2 gap-6 page-break-inside-avoid">
				<div className="bg-slate-100 p-4 rounded-[var(--radius)] border-l-4 border-slate-400">
					<h4 className="text-xs font-black uppercase mb-2 flex items-center gap-2">
						<ShieldCheck className="h-3 w-3" /> Exclusions types
					</h4>
					<ul className="text-[11px] text-slate-600 space-y-1">
						<li>• Travaux de structure non prévus au diagnostic</li>
						<li>• Remise en conformité des réseaux existants</li>
						<li>• Frais de stationnement ou autorisations de voirie</li>
					</ul>
				</div>
				<div className="bg-primary/5 p-4 rounded-[var(--radius)] border-l-4 border-primary">
					<h4 className="text-xs font-black uppercase mb-2">
						Prochaines étapes
					</h4>
					<div className="flex flex-col gap-2">
						<p className="text-[11px] text-slate-700">
							1. Valider les dimensions sur place.
						</p>
						<p className="text-[11px] text-slate-700">
							2. Comparer avec 2 autres devis locaux.
						</p>
					</div>
				</div>
			</div>

			{/* ACTIONS */}
			<div className="flex justify-center gap-4 py-4 border-t bg-slate-50 print:hidden">
				<Button
					variant="outline"
					onClick={() => {
						if (printRef.current) {
							handlePrint(() => printRef.current);
						}
					}}
				>
					<Download className="h-4 w-4 mr-2" />
					Télécharger le rapport PDF
				</Button>
			</div>
		</div>
	);
}
