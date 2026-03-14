"use client";

import { DocumentGrid } from "components/dashboard/DocumentGrid";
import { Typography } from "@/components/ui/Typography";
import { useProject } from "@/context/project/ProjectProvider";

export function AnalysisDocuments({
	groupId,
	fileId,
}: {
	groupId?: string;
	fileId?: string;
}) {
	const { files } = useProject();

	const relatedFiles = fileId
		? files.filter((file) => file.id === fileId)
		: groupId
			? files.filter((file) => file.groupId === groupId)
			: [];

	if (!relatedFiles || relatedFiles.length === 0) return null;

	return (
		<div className="bg-white p-6 space-y-6">
			<Typography variant="h3">
				{`Documents analysés (${relatedFiles.length})`}
			</Typography>
			<div className="scale-[0.98] origin-top">
				<DocumentGrid
					files={relatedFiles}
					columns="grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
				/>
			</div>
		</div>
	);
}
