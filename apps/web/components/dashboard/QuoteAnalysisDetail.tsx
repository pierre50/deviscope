"use client";

import {
	AlertCircle,
	AlertTriangle,
	CheckCircle2,
	Info,
	ListChecks,
	ShieldCheck,
	XCircle,
} from "lucide-react";
import { MarkdownRenderer } from "../ui/MarkdownRenderer";

interface QuoteAnalysisProps {
	analysis: {
		data: {
			category: string;
			devisInfo: {
				entreprise: string;
				siret: string;
				totalHt: number;
				totalTtc: number;
				adresse: string;
				dateDevis: string;
				validite: string;
				postes: {
					label: string;
					quantite: number;
					prixUnitaireHt: number;
					totalHt: number;
					totalTtc: number;
				}[];
			};
			legalAudit: {
				conformite: string;
				siretValid: boolean;
				siretMessage: string;
				insuranceMention: boolean;
				missingLegalFields: string[];
			};
			expertAnalysis: {
				globalScore: number;
				materialQuality: string;
				priceFeeling: string;
				missingItems: string[];
				redFlags: string[];
				strengths: string[];
			};
			expertVerdict: string;
			reportMarkdown: string;
		};
	};
}

function Badge({
	label,
	status,
	detail,
}: {
	label: string;
	status: boolean;
	detail?: string;
}) {
	return (
		<div
			className={`flex flex-col gap-1 p-3 rounded-xl border ${
				status
					? "bg-emerald-50 border-emerald-100 text-emerald-700"
					: "bg-amber-50 border-amber-100 text-amber-700"
			}`}
		>
			<div className="flex items-center justify-between">
				<span className="text-[10px] uppercase font-bold opacity-70">
					{label}
				</span>
				{status ? (
					<CheckCircle2 className="h-4 w-4" />
				) : (
					<XCircle className="h-4 w-4" />
				)}
			</div>
			<span className="text-xs font-semibold truncate">{detail}</span>
		</div>
	);
}

export function QuoteAnalysisDetail({ analysis }: QuoteAnalysisProps) {
	const { data } = analysis;

	return (
		<div className="space-y-6 py-4">
			{/* VERDICT + SCORE */}
			<div className="flex flex-col md:flex-row gap-4">
				<div className="flex-1 rounded-2xl p-6 border bg-white shadow-sm border-slate-100">
					<div className="flex items-center gap-3 mb-3">
						<div className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
							<ShieldCheck size={20} />
						</div>
						<h3 className="font-bold text-lg text-slate-800">
							Verdict de l’expert
						</h3>
					</div>

					<p className="text-sm text-slate-600 italic mb-4">
						"{data.expertVerdict}"
					</p>

					<div className="flex flex-wrap gap-2">
						<span className="badge">
							Qualité : {data.expertAnalysis.materialQuality}
						</span>
						<span className="badge">
							Prix : {data.expertAnalysis.priceFeeling}
						</span>
					</div>
				</div>

				<div className="bg-white border rounded-2xl p-6 flex flex-col items-center justify-center min-w-[160px] shadow-sm">
					<span className="text-[10px] uppercase font-black text-slate-400">
						Score global
					</span>
					<span
						className={`text-4xl font-black ${
							data.expertAnalysis.globalScore >= 80
								? "text-emerald-500"
								: data.expertAnalysis.globalScore >= 60
									? "text-amber-500"
									: "text-red-500"
						}`}
					>
						{data.expertAnalysis.globalScore}
					</span>
					<span className="text-xs font-bold text-slate-400">/ 100</span>
				</div>
			</div>

			{/* INFOS LEGALES */}
			<div className="grid grid-cols-1 md:grid-cols-3 gap-3">
				<Badge
					label="SIRET"
					status={data.legalAudit.siretValid}
					detail={data.legalAudit.siretMessage}
				/>
				<Badge
					label="Assurance"
					status={data.legalAudit.insuranceMention}
					detail={data.legalAudit.insuranceMention ? "Présente" : "Manquante"}
				/>
				<Badge
					label="Conformité"
					status={data.legalAudit.conformite.startsWith("✅")}
					detail={data.legalAudit.conformite}
				/>
			</div>

			{/* POINTS FORTS */}
			{data.expertAnalysis.strengths.length > 0 && (
				<div className="bg-emerald-50 border border-emerald-100 rounded-xl p-5">
					<h4 className="text-sm font-bold flex items-center gap-2 text-emerald-800 mb-3">
						<ListChecks className="h-4 w-4" /> Points forts
					</h4>
					<ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
						{data.expertAnalysis.strengths.map((item, i) => (
							<li
								key={i}
								className="flex items-center gap-2 text-xs text-emerald-700"
							>
								<CheckCircle2 className="h-3 w-3" /> {item}
							</li>
						))}
					</ul>
				</div>
			)}

			{/* POINTS DE VIGILANCE */}
			{data.expertAnalysis.missingItems.length > 0 && (
				<div className="bg-amber-50 border border-amber-100 rounded-xl p-5">
					<h4 className="text-sm font-bold flex items-center gap-2 text-amber-800 mb-3">
						<AlertTriangle className="h-4 w-4" /> Points de vigilance
					</h4>
					<ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
						{data.expertAnalysis.missingItems.map((item, i) => (
							<li
								key={i}
								className="flex items-center gap-2 text-xs text-amber-700"
							>
								<AlertCircle className="h-3 w-3" /> {item}
							</li>
						))}
					</ul>
				</div>
			)}

			{/* LIGNES DU DEVIS */}
			<div className="bg-white border rounded-2xl p-6 shadow-sm">
				<h4 className="font-bold text-sm mb-3">Détail du devis</h4>
				<div className="space-y-2 text-xs">
					{data.devisInfo.postes.map((p, i) => (
						<div key={i} className="flex justify-between border-b pb-1">
							<span>{p.label}</span>
							<span className="font-semibold">{p.totalTtc.toFixed(2)} €</span>
						</div>
					))}
				</div>
			</div>

			{/* RAPPORT MARKDOWN */}
			<div className="space-y-3">
				<h4 className="text-sm font-bold flex items-center gap-2 text-slate-700">
					<Info className="h-4 w-4 text-indigo-500" /> Rapport détaillé
				</h4>
				<div className="prose prose-sm max-w-none border rounded-2xl p-8 bg-white shadow-sm">
					<MarkdownRenderer content={data.reportMarkdown} />
				</div>
			</div>
		</div>
	);
}
