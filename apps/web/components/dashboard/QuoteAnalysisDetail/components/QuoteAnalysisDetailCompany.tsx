"use client";

import { Building2, FileText, Info, MapPin } from "lucide-react";

import type { LegalAudit, RawExtraction } from "../QuoteAnalysisDetail.types";

export interface QuoteAnalysisDetailCompanyProps {
	rawExtraction: RawExtraction;
	legalAudit: LegalAudit;
}

export function QuoteAnalysisDetailCompany({
	rawExtraction,
	legalAudit,
}: QuoteAnalysisDetailCompanyProps) {
	const yearsInBusiness = legalAudit.creationDate
		? Math.floor(
				(Date.now() - new Date(legalAudit.creationDate).getTime()) /
					(365.25 * 24 * 60 * 60 * 1000),
			)
		: null;

	return (
		<div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
			<div className="p-4 border-b border-slate-50 bg-slate-50/50">
				<h3 className="font-bold text-[11px] text-slate-500 uppercase tracking-widest flex items-center gap-2">
					<Building2 className="h-4 w-4 text-slate-400" />
					L'entreprise
				</h3>
			</div>

			<div className="p-5 space-y-6">
				{/* Ligne 1: Nom et Expérience */}
				<div>
					<p className="font-bold text-lg text-slate-900 leading-tight">
						{legalAudit.companyName || rawExtraction.entreprise}
					</p>
					{yearsInBusiness !== null && (
						<span className="inline-flex items-center mt-1 px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 uppercase tracking-wide">
							{yearsInBusiness} ans d'existence
						</span>
					)}
				</div>

				{/* Grille d'infos */}
				<div className="grid grid-cols-2 gap-y-4 gap-x-2 border-t border-slate-50 pt-5">
					<InfoItem label="SIRET" value={rawExtraction.siret} mono />
					<InfoItem label="Code NAF" value={legalAudit.activityCode} mono />
					<InfoItem label="Téléphone" value={rawExtraction.telephone} mono />
					<InfoItem
						label="Email"
						value={rawExtraction.email}
						mono
						className="break-all"
					/>
					<div className="col-span-2">
						<InfoItem
							label="Adresse"
							value={legalAudit.address || rawExtraction.adresse}
						/>
					</div>
				</div>
			</div>
		</div>
	);
}

// Petit composant interne pour éviter de répéter le style
function InfoItem({
	label,
	value,
	mono,
	className,
}: {
	label: string;
	value?: string;
	mono?: boolean;
	className?: string;
}) {
	if (!value) return null;
	return (
		<div>
			<p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
				{label}
			</p>
			<p
				className={`text-xs text-slate-700 mt-0.5 ${mono ? "font-mono" : "font-medium"} ${className}`}
			>
				{value}
			</p>
		</div>
	);
}
