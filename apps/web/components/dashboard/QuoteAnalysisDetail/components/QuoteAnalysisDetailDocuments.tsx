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
			icon={ListChecks}
			variant="neutral"
			noPadding
		>
			<div className="p-4 bg-slate-50/30">
				<div className="scale-[0.98] origin-top">
					<DocumentGrid files={relatedFiles} />
				</div>
			</div>
		</AnalysisActionCard>
	);
}
