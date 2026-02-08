"use client";

import { DocumentGrid } from "components/dashboard/DocumentGrid";
import { ListChecks } from "lucide-react";
import { useProject } from "@/context/project/ProjectProvider";

export function QuoteAnalysisDetailDocuments({ groupId }: { groupId: string }) {
	const { files } = useProject();

	const relatedFiles = groupId
		? files.filter((file) => file.groupId === groupId)
		: [];

	if (!relatedFiles || relatedFiles.length === 0) return null;

	return (
		<div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
			{/* Header cohérent */}
			<div className="p-4 border-b border-slate-50 bg-slate-50/50">
				<h3 className="font-bold text-[11px] text-slate-500 uppercase tracking-widest flex items-center gap-2">
					<ListChecks className="h-3.5 w-3.5" />
					Documents analysés ({relatedFiles.length})
				</h3>
			</div>

			<div className="p-4 bg-slate-50/30">
				{/* On réduit peut-être un peu l'échelle interne si DocumentGrid est imposant */}
				<div className="scale-[0.98] origin-top">
					<DocumentGrid files={relatedFiles} />
				</div>
			</div>
		</div>
	);
}
