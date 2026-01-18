"use client";

import type { ProjectFile } from "@deviscope/shared";
import { FilePreview } from "./FilePreview";

interface DocumentGridProps {
	files: ProjectFile[];
	columns?: string;
}

export const DocumentGrid = ({
	files,
	columns = "grid-cols-2",
}: DocumentGridProps) => {
	return (
		<div className={`grid ${columns} gap-3`}>
			{files.map((file) => (
				<div
					key={file.id}
					className="animate-in fade-in zoom-in-95 duration-300 h-full"
				>
					<FilePreview
						fileData={{
							name: file.name,
							url: file.url,
							type: file.type,
							size: file.size,
						}}
					/>
				</div>
			))}
		</div>
	);
};
