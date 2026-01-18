"use client";

import type { ProjectFile } from "@deviscope/shared";
import { FilePreview } from "./FilePreview";

interface DocumentGridProps {
	files: ProjectFile[];
}

export const DocumentGrid = ({ files }: DocumentGridProps) => {
	return (
		<div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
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
