"use client";

import { DocumentGrid } from "components/dashboard/DocumentGrid";
import { ListChecks } from "lucide-react";
import { useProject } from "@/context/project/ProjectProvider";
import { AnalysisActionCard } from "../../AnalysisActionCard";

export function QuoteAnalysisDetailDocuments({ groupId }: { groupId: string }) {
	const { files } = useProject();

	const relatedFiles = groupId
		? files.filter((file) => file.groupId === groupId)
		: [];

	if (!relatedFiles || relatedFiles.length === 0) return null;

	return (
		<AnalysisActionCard
			title={`Documents analysés (${relatedFiles.length})`}
			icon={<ListChecks className="h-5 w-5 text-slate-400" />}
			variant="neutral"
			noPadding // On veut que la zone grise du DocumentGrid soit flush
		>
			<div className="p-4 bg-slate-50/30">
				{/* Le scale 0.98 est une bonne idée pour éviter que les cartes 
                  de documents ne paraissent trop "massives" dans le rapport d'expertise 
                */}
				<div className="scale-[0.98] origin-top">
					<DocumentGrid files={relatedFiles} />
				</div>
			</div>
		</AnalysisActionCard>
	);
}
