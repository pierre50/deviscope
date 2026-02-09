"use client";

import {
	Building2,
	Hash,
	Mail,
	MapPin,
	Phone,
	ShieldCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { DataPoint } from "@/components/ui/DataPoint";
import { AnalysisActionCard } from "../../AnalysisActionCard";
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
		<AnalysisActionCard
			title="L'entreprise"
			icon={<Building2 className="h-5 w-5 text-slate-400" />}
			variant="neutral"
		>
			<div className="space-y-6">
				{/* En-tête : Nom et Badge Expérience */}
				<div>
					<h4 className="font-black text-xl text-slate-900 leading-tight tracking-tight">
						{legalAudit.companyName || rawExtraction.entreprise}
					</h4>
					{yearsInBusiness !== null && (
						<div className="flex items-center gap-2 mt-2">
							<Badge variant="primaryGlass" size="xs" className="gap-1.5 py-1">
								<ShieldCheck className="h-3 w-3" />
								{yearsInBusiness} ans d'existence
							</Badge>
						</div>
					)}
				</div>

				{/* Grille d'infos administratives et contact */}
				<div className="grid grid-cols-2 gap-y-5 gap-x-4 pt-2">
					<DataPoint
						label="SIRET"
						value={rawExtraction.siret}
						icon={ShieldCheck}
						className="font-mono tracking-tighter"
					/>
					<DataPoint
						label="Code NAF"
						value={legalAudit.activityCode}
						icon={Hash}
						className="font-mono"
					/>
					<DataPoint
						label="Téléphone"
						value={rawExtraction.telephone}
						icon={Phone}
					/>
					<DataPoint
						label="Email"
						value={rawExtraction.email}
						icon={Mail}
						className="break-all"
					/>

					<div className="col-span-2 pt-2 border-t border-slate-50">
						<DataPoint
							label="Adresse du siège"
							value={legalAudit.address || rawExtraction.adresse}
							icon={MapPin}
						/>
					</div>
				</div>
			</div>
		</AnalysisActionCard>
	);
}
