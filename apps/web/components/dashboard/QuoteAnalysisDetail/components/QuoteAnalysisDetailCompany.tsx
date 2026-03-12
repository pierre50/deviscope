"use client";

import type { QuoteAnalysis } from "@deviscope/shared";
import {
	CreditCard,
	Hash,
	Mail,
	MapPin,
	Phone,
	ShieldCheck,
	User,
	Users,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { DataPoint } from "@/components/ui/DataPoint";
import { Typography } from "@/components/ui/Typography";
import { AnalysisActionCard } from "../../AnalysisActionCard";

export interface QuoteAnalysisDetailCompanyProps {
	rawExtraction: QuoteAnalysis.RawExtraction;
	legalAudit: QuoteAnalysis.LegalAudit;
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

	const siretDisplay = legalAudit.siret || rawExtraction.siret;

	return (
		<AnalysisActionCard title="L'entreprise">
			<div className="flex flex-wrap gap-3 items-center">
				<Typography variant="p" bold>
					{legalAudit.companyName || rawExtraction.entreprise}
				</Typography>
				<div className="flex items-center gap-2">
					{yearsInBusiness !== null && (
						<Badge
							variant={yearsInBusiness > 5 ? "successGlass" : "secondary"}
							className="gap-1.5 py-1"
						>
							<ShieldCheck className="h-3 w-3" />
							{yearsInBusiness} ans d'existence
						</Badge>
					)}
					{rawExtraction.soustraitance && (
						<Badge variant="warningGlass" className="gap-1.5 py-1">
							<Users className="h-3 w-3" />
							Sous-traitance mentionnée
						</Badge>
					)}
				</div>
			</div>

			<div className="grid grid-cols-2 gap-y-5 gap-x-4 pt-4">
				<DataPoint
					label="SIRET"
					value={siretDisplay}
					icon={ShieldCheck}
					className="font-mono tracking-tighter"
				/>
				<DataPoint
					label="Code NAF"
					value={legalAudit.activityCode}
					icon={Hash}
					className="font-mono"
				/>
				{rawExtraction.tvaIntracom && (
					<DataPoint
						label="TVA intracommunautaire"
						value={rawExtraction.tvaIntracom}
						icon={Hash}
						className="font-mono"
					/>
				)}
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
				<DataPoint
					label="Contact"
					value={rawExtraction.contactNom}
					icon={User}
				/>
				<DataPoint
					label="Tél. contact"
					value={rawExtraction.contactTelephone}
					icon={Phone}
				/>
				<DataPoint label="IBAN" value={rawExtraction.iban} icon={CreditCard} />

				<div className="col-span-2 pt-2 border-t border-slate-50">
					<DataPoint
						label="Adresse du siège"
						value={legalAudit.address || rawExtraction.adresse}
						icon={MapPin}
					/>
				</div>
			</div>
		</AnalysisActionCard>
	);
}
