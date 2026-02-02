"use client";

import {
	AlertCircle,
	AlertTriangle,
	Building2,
	Calendar,
	CheckCircle2,
	Clock,
	Euro,
	FileText,
	Info,
	ListChecks,
	MapPin,
	ShieldAlert,
	ShieldCheck,
} from "lucide-react";
import { useProject } from "@/context/project/ProjectProvider";
import { CircularGauge } from "../ui/CircularGauge";
import { MarkdownRenderer } from "../ui/MarkdownRenderer";
import { StatusBadge } from "../ui/StatusBadge";
import { DocumentGrid } from "./DocumentGrid";

interface QuoteAnalysisProps {
	analysis?: {
		groupId: string;
		data?: {
			category?: string;
			devisInfo?: {
				entreprise?: string;
				siret?: string;
				totalHt?: number;
				totalTtc?: number;
				adresse?: string;
				dateDevis?: string;
				validite?: string;
				postes?: {
					label?: string;
					quantite?: number;
					prixUnitaireHt?: number;
					totalHt?: number;
					totalTtc?: number;
				}[];
			};
			legalAudit?: {
				conformite?: string;
				siretValid?: boolean;
				siretMessage?: string;
				insuranceMention?: boolean;
				missingLegalFields?: string[];
				companyName?: string;
				address?: string;
				activityCode?: string;
			};
			expertAnalysis?: {
				globalScore?: number;
				materialQuality?: string;
				priceFeeling?: string;
				missingItems?: string[];
				redFlags?: string[];
				strengths?: string[];
			};
			expertVerdict?: string;
			reportMarkdown?: string;
		};
	};
}

const safe = <T,>(v: T | undefined | null, fallback: T): T =>
	v === undefined || v === null ? fallback : v;

export function QuoteAnalysisDetail({ analysis }: QuoteAnalysisProps) {
	const { files } = useProject();
	const data = analysis?.data;

	if (!data) {
		return (
			<div className="max-w-4xl mx-auto p-12 text-center text-slate-500">
				<AlertTriangle className="mx-auto mb-4 h-10 w-10 text-amber-500" />
				<p className="font-semibold">Aucune donnée d’analyse disponible</p>
				<p className="text-sm">Le devis n’a pas pu être interprété.</p>
			</div>
		);
	}

	const devisInfo = data.devisInfo ?? {};
	const legalAudit = data.legalAudit ?? {};
	const expertAnalysis = data.expertAnalysis ?? {};

	const strengths = expertAnalysis.strengths ?? [];
	const redFlags = expertAnalysis.redFlags ?? [];
	const missingItems = expertAnalysis.missingItems ?? [];
	const postes = devisInfo.postes ?? [];

	const globalScore = safe(expertAnalysis.globalScore, 0);

	const scoreColor =
		globalScore >= 80 ? "emerald" : globalScore >= 60 ? "amber" : "red";

	const relatedFiles = analysis?.groupId
		? files.filter((file) => file.groupId === analysis.groupId)
		: [];

	return (
		<div className="max-w-6xl mx-auto space-y-6 p-6 bg-slate-50">
			{/* HEADER */}
			<div className="bg-gradient-to-br from-primary to-purple-700 rounded-[var(--radius)] p-8 text-white shadow-xl">
				<div className="flex flex-col md:flex-row items-center justify-between gap-6">
					<div className="flex-1">
						<div className="flex items-center gap-2 mb-2">
							<ShieldCheck className="h-6 w-6" />
							<h1 className="text-2xl font-black">Analyse de devis</h1>
						</div>
						<p className="text-indigo-100 text-sm mb-4">
							{devisInfo.entreprise || "Entreprise inconnue"} •{" "}
							{data.category || "Catégorie non renseignée"}
						</p>
						<div className="flex flex-wrap gap-2">
							<StatusBadge status={legalAudit.siretValid} label="SIRET" />
							<StatusBadge
								status={legalAudit.insuranceMention}
								label="Assurance"
							/>
							<span className="px-3 py-1.5 bg-white/20 backdrop-blur-sm rounded-full text-xs font-semibold">
								{expertAnalysis.priceFeeling || "Non évalué"}
							</span>
						</div>
					</div>
					<CircularGauge score={globalScore} size="lg" />
				</div>
			</div>

			{/* VERDICT */}
			<div className="bg-white rounded-[var(--radius)] p-6 shadow-sm border border-slate-200">
				<div className="flex items-start gap-4">
					<div className={`p-3 rounded-[var(--radius)] bg-${scoreColor}-100`}>
						<ShieldCheck className={`h-6 w-6 text-${scoreColor}-600`} />
					</div>
					<div className="flex-1">
						<h2 className="font-bold text-lg mb-2 text-slate-800">
							Verdict de l'expert
						</h2>
						<p className="text-slate-600 leading-relaxed italic">
							"{data.expertVerdict || "Aucun verdict disponible."}"
						</p>
					</div>
				</div>
			</div>

			{/* ENTREPRISE */}
			<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
				<div className="bg-white rounded-[var(--radius)] p-6 shadow-sm border border-slate-200 space-y-4">
					<h3 className="font-bold flex items-center gap-2 text-slate-800">
						<Building2 className="h-5 w-5 text-primary" />
						Informations entreprise
					</h3>

					<div className="space-y-3 text-sm">
						<div className="flex items-start gap-3">
							<Building2 className="h-4 w-4 text-slate-400 mt-0.5" />
							<div>
								<p className="text-xs text-slate-500 font-medium">Entreprise</p>
								<p className="font-semibold text-slate-800">
									{legalAudit.companyName ||
										devisInfo.entreprise ||
										"Non renseigné"}
								</p>
							</div>
						</div>

						<div className="flex items-start gap-3">
							<FileText className="h-4 w-4 text-slate-400 mt-0.5" />
							<div>
								<p className="text-xs text-slate-500 font-medium">SIRET</p>
								<p className="font-mono text-xs text-slate-700">
									{devisInfo.siret || "Non renseigné"}
								</p>
								<p className="text-xs mt-1 text-slate-500">
									{legalAudit.siretMessage || "Vérification impossible"}
								</p>
							</div>
						</div>

						<div className="flex items-start gap-3">
							<MapPin className="h-4 w-4 text-slate-400 mt-0.5" />
							<div>
								<p className="text-xs text-slate-500 font-medium">Adresse</p>
								<p className="text-slate-700">
									{legalAudit.address || devisInfo.adresse || "Non renseignée"}
								</p>
							</div>
						</div>

						{legalAudit.activityCode && (
							<div className="flex items-start gap-3">
								<Info className="h-4 w-4 text-slate-400 mt-0.5" />
								<div>
									<p className="text-xs text-slate-500 font-medium">Code NAF</p>
									<p className="font-mono text-xs text-slate-700">
										{legalAudit.activityCode}
									</p>
								</div>
							</div>
						)}
					</div>
				</div>

				{/* MONTANTS */}
				<div className="bg-white rounded-[var(--radius)] p-6 shadow-sm border border-slate-200 space-y-4">
					<h3 className="font-bold flex items-center gap-2 text-slate-800">
						<Euro className="h-5 w-5 text-emerald-500" />
						Montants
					</h3>

					<div className="space-y-3">
						<div className="flex justify-between items-center p-4 bg-slate-50 rounded-[var(--radius)]">
							<span className="text-sm text-slate-600">Total HT</span>
							<span className="text-xl font-bold text-slate-800">
								{safe(devisInfo.totalHt, 0).toLocaleString("fr-FR")} €
							</span>
						</div>

						<div className="flex justify-between items-center p-4 bg-gradient-to-r from-primary to-purple-600 rounded-[var(--radius)] text-white">
							<span className="text-sm font-medium">Total TTC</span>
							<span className="text-2xl font-black">
								{safe(devisInfo.totalTtc, 0).toLocaleString("fr-FR")} €
							</span>
						</div>

						<div className="grid grid-cols-2 gap-3 text-xs">
							<div className="flex items-center gap-2 text-slate-600">
								<Calendar className="h-3.5 w-3.5" />
								{devisInfo.dateDevis
									? new Date(devisInfo.dateDevis).toLocaleDateString("fr-FR")
									: "Non renseigné"}
							</div>
							<div className="flex items-center gap-2 text-slate-600">
								<Clock className="h-3.5 w-3.5" />
								Valide {devisInfo.validite || "Non précisée"}
							</div>
						</div>
					</div>
				</div>
			</div>

			{/* BLOCS ANALYSE */}
			{strengths.length > 0 && (
				<div className="bg-emerald-50 border-2 border-emerald-200 rounded-[var(--radius)] p-6">
					<h3 className="font-bold flex items-center gap-2 text-emerald-800 mb-4">
						<ListChecks className="h-5 w-5" />
						Points forts ({strengths.length})
					</h3>
					<div className="grid grid-cols-1 md:grid-cols-2 gap-3">
						{strengths.map((item, i) => (
							<div
								key={i}
								className="flex items-start gap-3 bg-white/60 p-3 rounded-[var(--radius)]"
							>
								<CheckCircle2 className="h-4 w-4 text-emerald-600 mt-0.5" />
								<span className="text-sm text-emerald-900">{item}</span>
							</div>
						))}
					</div>
				</div>
			)}

			{redFlags.length > 0 && (
				<div className="bg-red-50 border-2 border-red-200 rounded-[var(--radius)] p-6">
					<h3 className="font-bold flex items-center gap-2 text-red-800 mb-4">
						<ShieldAlert className="h-5 w-5" />
						Points d'alerte ({redFlags.length})
					</h3>
					<div className="space-y-2">
						{redFlags.map((item, i) => (
							<div
								key={i}
								className="flex items-start gap-3 bg-white/60 p-3 rounded-[var(--radius)]"
							>
								<AlertCircle className="h-4 w-4 text-red-600 mt-0.5" />
								<span className="text-sm text-red-900 font-medium">{item}</span>
							</div>
						))}
					</div>
				</div>
			)}

			{missingItems.length > 0 && (
				<div className="bg-amber-50 border-2 border-amber-200 rounded-[var(--radius)] p-6">
					<h3 className="font-bold flex items-center gap-2 text-amber-800 mb-4">
						<AlertTriangle className="h-5 w-5" />À clarifier avec l'entreprise (
						{missingItems.length})
					</h3>
					<div className="grid grid-cols-1 md:grid-cols-2 gap-2">
						{missingItems.map((item, i) => (
							<div
								key={i}
								className="flex items-center gap-2 text-sm text-amber-900 bg-white/40 px-3 py-2 rounded-[var(--radius)]"
							>
								<div className="w-1.5 h-1.5 rounded-full bg-amber-500" />
								{item}
							</div>
						))}
					</div>
				</div>
			)}

			{/* POSTES */}
			{postes.length > 0 && (
				<div className="bg-white rounded-[var(--radius)] p-6 shadow-sm border border-slate-200">
					<h3 className="font-bold flex items-center gap-2 text-slate-800 mb-4">
						<FileText className="h-5 w-5 text-primary" />
						Détail des postes
					</h3>
					<div className="overflow-x-auto">
						<table className="w-full text-sm">
							<thead className="bg-slate-50 border-b-2 border-slate-200">
								<tr>
									<th className="text-left p-3">Désignation</th>
									<th className="text-center p-3">Qté</th>
									<th className="text-right p-3">P.U. HT</th>
									<th className="text-right p-3">Total HT</th>
									<th className="text-right p-3">Total TTC</th>
								</tr>
							</thead>
							<tbody className="divide-y">
								{postes.map((p, i) => (
									<tr key={i}>
										<td className="p-3">{p.label || "—"}</td>
										<td className="p-3 text-center">{safe(p.quantite, 0)}</td>
										<td className="p-3 text-right">
											{safe(p.prixUnitaireHt, 0).toLocaleString("fr-FR")} €
										</td>
										<td className="p-3 text-right">
											{safe(p.totalHt, 0).toLocaleString("fr-FR")} €
										</td>
										<td className="p-3 text-right font-bold text-primary">
											{safe(p.totalTtc, 0).toLocaleString("fr-FR")} €
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				</div>
			)}

			{/* RAPPORT */}
			<div className="bg-white rounded-[var(--radius)] p-8 shadow-sm border border-slate-200">
				<h3 className="font-bold flex items-center gap-2 text-slate-800 mb-6">
					<FileText className="h-5 w-5 text-primary" />
					Rapport détaillé de l'expert
				</h3>
				<div className="prose prose-slate prose-sm max-w-none">
					{data.reportMarkdown ? (
						<MarkdownRenderer content={data.reportMarkdown} />
					) : (
						<p className="italic text-slate-400">
							Aucun rapport détaillé disponible.
						</p>
					)}
				</div>
			</div>

			{relatedFiles && relatedFiles.length > 0 && (
				<div className="space-y-4">
					<div className="flex items-center gap-2 px-2">
						<ListChecks className="h-5 w-5 text-slate-400" />
						<h3 className="font-bold text-slate-800">Documents sources</h3>
					</div>

					{/* On réutilise ton composant existant */}
					<DocumentGrid
						files={relatedFiles}
						// Tu peux ajouter des props si ton DocumentGrid en a (lecture seule ?)
					/>
				</div>
			)}
		</div>
	);
}
