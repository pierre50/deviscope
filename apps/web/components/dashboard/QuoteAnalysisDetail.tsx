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
import { StatusBadge } from "../ui/StatusBadge";
import { DocumentGrid } from "./DocumentGrid";

interface QuoteAnalysisProps {
	analysis?: {
		groupId: string;
		data?: {
			rawExtraction?: {
				entreprise?: string;
				siret?: string;
				totalTtc?: number;
				totalHt?: number;
				adresse?: string;
				email?: string;
				telephone?: string;
				dateDevis?: string;
				validite?: string;
				numeroDevis?: string;
				delaiExecution?: string;
				conditionsPaiement?: string;
				garanties?: string;
				postes?: Array<{
					label?: string;
					quantite?: number;
					prixUnitaireHt?: number;
					totalHt?: number;
					totalTtc?: number;
				}>;
			};
			legalAudit?: {
				healthStatus?: "OK" | "CRITICAL";
				siretValid?: boolean;
				siretMessage?: string;
				companyName?: string;
				address?: string;
				activityCode?: string;
				creationDate?: string;
				isClosed?: boolean;
				lastProcedureType?: string;
				historique?: Array<{
					type: string;
					date: string;
					daysAgo: number;
				}>;
				insuranceMention?: boolean;
				isRge?: boolean;
				rgeMessage?: string;
				certifications?: Array<{
					qualification: string;
					organisme: string;
					dateDebut: string;
					dateFin: string;
				}>;
				missingLegalFields?: string[];
			};
			technicalAnalysis?: {
				materialQuality?: string;
				priceFeeling?: string;
				visualSummary?: string;
				strengths?: string[];
				redFlags?: string[];
				missingItems?: string[];
			};
			verdict?: {
				globalScore?: number;
				expertVerdict?: string;
			};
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
				<p className="font-semibold">Aucune donnée d'analyse disponible</p>
				<p className="text-sm">Le devis n'a pas pu être interprété.</p>
			</div>
		);
	}

	const rawExtraction = data.rawExtraction ?? {};
	const legalAudit = data.legalAudit ?? {};
	const technicalAnalysis = data.technicalAnalysis ?? {};
	const verdict = data.verdict ?? {};

	const isSiretValid = legalAudit.siretValid;
	const isCritical = legalAudit.healthStatus === "CRITICAL";
	const isUnknown = !isSiretValid;
	const hasRecidive = (legalAudit.historique?.length || 0) > 1;

	const strengths = technicalAnalysis.strengths ?? [];
	const redFlags = technicalAnalysis.redFlags ?? [];
	const missingItems = technicalAnalysis.missingItems ?? [];
	const postes = rawExtraction.postes ?? [];

	const globalScore = safe(verdict.globalScore, 0);

	const scoreColor =
		globalScore >= 80 ? "emerald" : globalScore >= 60 ? "amber" : "red";

	const relatedFiles = analysis?.groupId
		? files.filter((file) => file.groupId === analysis.groupId)
		: [];

	// Calcule ancienneté entreprise
	const createdDate = legalAudit.creationDate
		? new Date(legalAudit.creationDate)
		: null;
	const yearsInBusiness = createdDate
		? Math.floor(
				(Date.now() - createdDate.getTime()) / (365.25 * 24 * 60 * 60 * 1000),
			)
		: null;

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
							{legalAudit.companyName ||
								rawExtraction.entreprise ||
								"Entreprise inconnue"}
						</p>
						<div className="flex flex-wrap gap-2">
							<StatusBadge status={legalAudit.siretValid} label="SIRET" />
							{legalAudit.isRge && (
								<span className="px-3 py-1.5 bg-emerald-500/30 backdrop-blur-sm border border-emerald-400/50 rounded-full text-xs font-bold text-white flex items-center gap-1">
									<ShieldCheck className="h-3 w-3" /> RGE
								</span>
							)}
							<StatusBadge
								status={legalAudit.insuranceMention}
								label="Assurance"
							/>
							<span className="px-3 py-1.5 bg-white/20 backdrop-blur-sm rounded-full text-xs font-semibold">
								{technicalAnalysis.priceFeeling || "Non évalué"}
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
						<p className="text-slate-600 leading-relaxed">
							{verdict.expertVerdict || "Aucun verdict disponible."}
						</p>
					</div>
				</div>
			</div>

			{/* SANTÉ LÉGALE */}
			<div
				className={`rounded-[var(--radius)] border-2 p-6 transition-all ${
					isCritical
						? "bg-red-50 border-red-200 shadow-md shadow-red-100"
						: isUnknown
							? "bg-amber-50 border-amber-200 shadow-sm"
							: "bg-white border-slate-200 shadow-sm"
				}`}
			>
				<div className="flex items-center justify-between mb-4">
					<h3
						className={`font-bold flex items-center gap-2 ${
							isCritical
								? "text-red-700"
								: isUnknown
									? "text-amber-700"
									: "text-slate-800"
						}`}
					>
						{isCritical ? (
							<ShieldAlert className="h-5 w-5 animate-pulse" />
						) : isUnknown ? (
							<AlertTriangle className="h-5 w-5 text-amber-500" />
						) : (
							<ShieldCheck className="h-5 w-5 text-emerald-500" />
						)}
						Santé légale de l'entreprise
					</h3>
					<StatusBadge
						status={!isCritical && !isUnknown}
						label={isCritical ? "DANGER" : isUnknown ? "INCONNU" : "SAIN"}
					/>
				</div>

				<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
					<div
						className={`p-4 rounded-[var(--radius)] ${
							isCritical
								? "bg-red-100/50"
								: isUnknown
									? "bg-amber-100/50"
									: "bg-slate-50"
						}`}
					>
						<p className="text-xs font-medium text-slate-500 uppercase mb-1">
							État BODACC
						</p>
						<p
							className={`text-sm font-bold ${
								isCritical
									? "text-red-600"
									: isUnknown
										? "text-amber-700"
										: "text-emerald-700"
							}`}
						>
							{isCritical
								? legalAudit.lastProcedureType ||
									"Procédure collective en cours"
								: isUnknown
									? "Vérification impossible (SIRET inconnu)"
									: "Aucune procédure détectée"}
						</p>
					</div>

					<div
						className={`p-4 rounded-[var(--radius)] ${
							isCritical
								? "bg-red-100/50"
								: isUnknown
									? "bg-amber-100/50"
									: "bg-slate-50"
						}`}
					>
						<p className="text-xs font-medium text-slate-500 uppercase mb-1">
							Risque de signature
						</p>
						<p
							className={`text-sm font-bold ${isCritical ? "text-red-600" : "text-slate-800"}`}
						>
							{isCritical
								? "⚠️ Très Élevé (Ne pas payer)"
								: isUnknown
									? "⚠️ Modéré (Identité non confirmée)"
									: "Faible / Normal"}
						</p>
					</div>
				</div>

				{isCritical && (
					<div className="mt-4 p-3 bg-red-600 text-white text-xs font-bold rounded-md flex items-center gap-2">
						<AlertCircle className="h-4 w-4" />
						L'entreprise est officiellement signalée au Bulletin Officiel des
						Annonces Civiles et Commerciales.
					</div>
				)}

				{isUnknown && (
					<div className="mt-4 p-3 bg-amber-600 text-white text-xs font-bold rounded-md flex items-center gap-2">
						<Info className="h-4 w-4" />
						Le SIRET n'étant pas reconnu, nous n'avons pas pu interroger les
						bases légales. Soyez vigilant.
					</div>
				)}
			</div>

			{/* HISTORIQUE BODACC */}
			{legalAudit.historique && legalAudit.historique.length > 0 && (
				<div className="bg-red-50 border-2 border-red-200 rounded-[var(--radius)] p-6">
					<h3 className="font-bold flex items-center gap-2 text-red-800 mb-4">
						<AlertCircle className="h-5 w-5" />
						Historique BODACC ({legalAudit.historique.length} procédures)
					</h3>
					<div className="space-y-2">
						{legalAudit.historique.map((proc, i) => (
							<div
								key={i}
								className="flex items-start gap-3 bg-white/60 p-3 rounded-[var(--radius)]"
							>
								<AlertTriangle className="h-4 w-4 text-red-600 mt-0.5" />
								<div className="text-sm text-red-900">
									<p className="font-medium">{proc.type}</p>
									<p className="text-xs text-red-700">
										{proc.date} ({proc.daysAgo} jours)
									</p>
								</div>
							</div>
						))}
					</div>
					{hasRecidive && (
						<div className="mt-4 p-3 bg-red-600 text-white text-xs font-bold rounded-md flex items-center gap-2">
							<AlertCircle className="h-4 w-4" />
							⚠️ RÉCIDIVE - L'entreprise a eu plusieurs procédures. Risque très
							élevé.
						</div>
					)}
				</div>
			)}

			{/* SECTION RGE */}
			<div
				className={`rounded-[var(--radius)] border-2 p-6 transition-all ${
					legalAudit.isRge
						? "bg-emerald-50 border-emerald-200 shadow-sm"
						: "bg-white border-slate-200 opacity-80"
				}`}
			>
				<div className="flex items-center justify-between mb-4">
					<h3
						className={`font-bold flex items-center gap-2 ${legalAudit.isRge ? "text-emerald-800" : "text-slate-500"}`}
					>
						<ShieldCheck
							className={`h-5 w-5 ${legalAudit.isRge ? "text-emerald-500" : "text-slate-400"}`}
						/>
						Certification RGE (Reconnu Garant Environnement)
					</h3>
					<StatusBadge
						status={!!legalAudit.isRge}
						label={legalAudit.isRge ? "CERTIFIÉ" : "NON CERTIFIÉ"}
					/>
				</div>

				{legalAudit.isRge ? (
					<div className="space-y-4">
						<p className="text-sm text-emerald-700 font-medium">
							✅ Cet artisan est certifié RGE. Les travaux sont éligibles aux
							aides de l'État (MaPrimeRénov', CEE, éco-PTZ).
						</p>
						<div className="grid grid-cols-1 md:grid-cols-2 gap-3">
							{legalAudit.certifications?.map((cert, i) => (
								<div
									key={i}
									className="bg-white/80 p-3 rounded-lg border border-emerald-100 space-y-1"
								>
									<div className="flex justify-between items-start gap-2">
										<p className="text-xs font-bold text-slate-800 leading-tight">
											{cert.qualification}
										</p>
										<span className="text-[10px] bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded font-bold uppercase">
											{cert.organisme}
										</span>
									</div>
									<div className="flex items-center gap-2 text-[10px] text-slate-500">
										<Calendar className="h-3 w-3" />
										<span>
											Valide jusqu'au{" "}
											{new Date(cert.dateFin).toLocaleDateString("fr-FR")}
										</span>
									</div>
								</div>
							))}
						</div>
					</div>
				) : (
					<div className="flex items-start gap-3 p-3 bg-slate-100 rounded-lg">
						<Info className="h-5 w-5 text-slate-500 mt-0.5" />
						<div>
							<p className="text-sm text-slate-600">
								{legalAudit.rgeMessage ||
									"Aucune certification RGE trouvée pour ce SIRET."}
							</p>
							<p className="text-xs text-slate-500 mt-1">
								Attention : sans cette certification, vous ne pourrez pas
								bénéficier des aides publiques pour vos travaux de rénovation
								énergétique.
							</p>
						</div>
					</div>
				)}
			</div>

			{/* INFOS ENTREPRISE */}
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
										rawExtraction.entreprise ||
										"Non renseigné"}
								</p>
								{yearsInBusiness !== null && (
									<p className="text-xs text-slate-500 mt-1">
										{yearsInBusiness} ans d'expérience
									</p>
								)}
							</div>
						</div>

						<div className="flex items-start gap-3">
							<FileText className="h-4 w-4 text-slate-400 mt-0.5" />
							<div>
								<p className="text-xs text-slate-500 font-medium">SIRET</p>
								<p className="font-mono text-xs text-slate-700">
									{rawExtraction.siret || "Non renseigné"}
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
									{legalAudit.address ||
										rawExtraction.adresse ||
										"Non renseignée"}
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
						Montants & Conditions
					</h3>

					<div className="space-y-3">
						<div className="flex justify-between items-center p-4 bg-slate-50 rounded-[var(--radius)]">
							<span className="text-sm text-slate-600">Total HT</span>
							<span className="text-xl font-bold text-slate-800">
								{safe(rawExtraction.totalHt, 0).toLocaleString("fr-FR")} €
							</span>
						</div>

						<div className="flex justify-between items-center p-4 bg-gradient-to-r from-primary to-purple-600 rounded-[var(--radius)] text-white">
							<span className="text-sm font-medium">Total TTC</span>
							<span className="text-2xl font-black">
								{safe(rawExtraction.totalTtc, 0).toLocaleString("fr-FR")} €
							</span>
						</div>

						<div className="space-y-2 text-xs">
							{rawExtraction.dateDevis && (
								<div className="flex items-center gap-2 text-slate-600">
									<Calendar className="h-3.5 w-3.5" />
									<span>
										Devis du{" "}
										{new Date(rawExtraction.dateDevis).toLocaleDateString(
											"fr-FR",
										)}
									</span>
								</div>
							)}

							{rawExtraction.numeroDevis && (
								<div className="flex items-center gap-2 text-slate-600">
									<FileText className="h-3.5 w-3.5" />
									<span>N° {rawExtraction.numeroDevis}</span>
								</div>
							)}

							{rawExtraction.delaiExecution && (
								<div className="flex items-center gap-2 text-slate-600">
									<Clock className="h-3.5 w-3.5" />
									<span>{rawExtraction.delaiExecution}</span>
								</div>
							)}

							{rawExtraction.validite && (
								<div className="flex items-center gap-2 text-slate-600">
									<AlertCircle className="h-3.5 w-3.5" />
									<span>Valide {rawExtraction.validite}</span>
								</div>
							)}
						</div>

						{rawExtraction.conditionsPaiement && (
							<div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900">
								<p className="font-bold mb-1">Conditions de paiement:</p>
								<p>{rawExtraction.conditionsPaiement}</p>
							</div>
						)}
					</div>
				</div>
			</div>

			{/* CONTACT */}
			<div className="bg-white rounded-[var(--radius)] p-6 shadow-sm border border-slate-200">
				<h3 className="font-bold flex items-center gap-2 text-slate-800 mb-4">
					<Info className="h-5 w-5 text-primary" />
					Contact & Informations
				</h3>
				<div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
					{rawExtraction.telephone && (
						<div>
							<p className="text-xs text-slate-500 font-medium">Téléphone</p>
							<p className="text-slate-700 font-mono">
								{rawExtraction.telephone}
							</p>
						</div>
					)}
					{rawExtraction.email && (
						<div>
							<p className="text-xs text-slate-500 font-medium">Email</p>
							<p className="text-slate-700 font-mono break-all">
								{rawExtraction.email}
							</p>
						</div>
					)}
					{rawExtraction.garanties && (
						<div className="md:col-span-2">
							<p className="text-xs text-slate-500 font-medium">Garanties</p>
							<p className="text-slate-700">{rawExtraction.garanties}</p>
						</div>
					)}
				</div>
			</div>

			{/* ANALYSE TECHNIQUE */}
			{technicalAnalysis.visualSummary && (
				<div className="bg-blue-50 border-2 border-blue-200 rounded-[var(--radius)] p-6">
					<h3 className="font-bold flex items-center gap-2 text-blue-800 mb-4">
						<Info className="h-5 w-5" />
						Résumé technique
					</h3>
					<p className="text-sm text-blue-900 leading-relaxed">
						{technicalAnalysis.visualSummary}
					</p>
				</div>
			)}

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

			{/* DOCUMENTS SOURCES */}
			{relatedFiles && relatedFiles.length > 0 && (
				<div className="space-y-4">
					<div className="flex items-center gap-2 px-2">
						<ListChecks className="h-5 w-5 text-slate-400" />
						<h3 className="font-bold text-slate-800">Documents sources</h3>
					</div>

					<DocumentGrid files={relatedFiles} />
				</div>
			)}
		</div>
	);
}
