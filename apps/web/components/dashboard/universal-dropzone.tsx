"use client";

import { FileText, Link as LinkIcon, Upload, X } from "lucide-react";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const UniversalDropzone = () => {
	const [files, setFiles] = React.useState<File[]>([]);
	const [isDragging, setIsDragging] = React.useState(false);

	const handleDragOver = (e: React.DragEvent) => {
		e.preventDefault();
		return setIsDragging(true);
	};

	const handleDragLeave = () => {
		return setIsDragging(false);
	};

	const handleDrop = (e: React.DragEvent) => {
		e.preventDefault();
		setIsDragging(false);
		const droppedFiles = Array.from(e.dataTransfer.files);
		return setFiles((prev) => {
			return [...prev, ...droppedFiles];
		});
	};

	return (
		<div className="w-full max-w-2xl mx-auto space-y-4">
			<div
				onDragOver={handleDragOver}
				onDragLeave={handleDragLeave}
				onDrop={handleDrop}
				className={cn(
					"relative group cursor-pointer rounded-2xl border-2 border-dashed transition-all duration-200",
					"flex flex-col items-center justify-center p-12",
					isDragging
						? "border-primary bg-primary/5"
						: "border-muted-foreground/20 hover:border-primary/50",
				)}
			>
				<div className="bg-primary/10 p-4 rounded-full mb-4 group-hover:scale-110 transition-transform">
					<Upload className="h-8 w-8 text-primary" />
				</div>

				<div className="text-center">
					<p className="text-lg font-semibold">
						Glissez vos devis ou photos ici
					</p>
					<p className="text-sm text-muted-foreground mt-1">
						PDF, JPG, PNG acceptés
					</p>
				</div>

				<div className="mt-6 flex items-center gap-4">
					<Button
						variant="outline"
						size="sm"
						onClick={() => {
							return console.log("Lien cliqué");
						}}
					>
						<LinkIcon className="h-4 w-4 mr-2" />
						Coller une URL
					</Button>
					<Button
						variant="outline"
						size="sm"
						onClick={() => {
							return console.log("Texte cliqué");
						}}
					>
						<FileText className="h-4 w-4 mr-2" />
						Décrire le projet
					</Button>
				</div>
			</div>

			{/* Liste des fichiers en attente */}
			{files.length > 0 && (
				<ul className="space-y-2">
					{files.map((file, idx) => {
						return (
							<li
								key={idx}
								className="flex items-center justify-between p-3 bg-white border rounded-lg shadow-sm"
							>
								<span className="text-sm font-medium truncate max-w-[200px]">
									{file.name}
								</span>
								<Button
									variant="ghost"
									size="icon"
									onClick={() => {
										return setFiles(
											files.filter((_, i) => {
												return i !== idx;
											}),
										);
									}}
								>
									<X className="h-4 w-4" />
								</Button>
							</li>
						);
					})}
				</ul>
			)}
		</div>
	);
};
