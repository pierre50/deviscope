"use client";

import type { FileData } from "@deviscope/shared";
import { Download, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import { SecureMedia } from "../ui/secure-media";

interface FilePreviewProps {
	fileData: FileData;
	isBot?: boolean;
	showLabel?: boolean;
}

export const FilePreview = ({
	fileData,
	isBot = false,
	showLabel = false,
}: FilePreviewProps) => {
	const handleDownload = (e: React.MouseEvent) => {
		e.stopPropagation();
		const link = document.createElement("a");
		link.href = fileData.url;
		link.download = fileData.name;
		document.body.appendChild(link);
		link.click();
		document.body.removeChild(link);
	};

	return (
		<div className="flex flex-col gap-2 w-full max-w-[240px]">
			{showLabel && (
				<p className="text-[10px] uppercase font-bold opacity-60 tracking-wider">
					{isBot ? "Document IA" : "Votre document"}
				</p>
			)}

			<div className="relative rounded-2xl border bg-white shadow-sm overflow-hidden border-slate-200 hover:border-blue-400 transition-colors">
				<Dialog>
					<DialogTrigger asChild>
						<div className="relative cursor-pointer w-full h-32 bg-slate-50 flex items-center justify-center overflow-hidden">
							<SecureMedia
								url={fileData.url}
								alt={fileData.name}
								type={fileData.type}
								className="h-full w-full object-cover"
							/>

							<div className="absolute inset-0 bg-black/10 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
								<div className="bg-white/90 p-2 rounded-full shadow-lg">
									<Eye className="h-5 w-5 text-slate-900" />
								</div>
							</div>
						</div>
					</DialogTrigger>

					<DialogContent className="max-w-4xl h-[85vh] flex flex-col p-0 gap-0">
						<DialogHeader className="p-4 border-b bg-white shrink-0">
							<div className="flex items-center justify-between w-full">
								<DialogTitle className="text-sm font-semibold truncate pr-8">
									{fileData.name}
								</DialogTitle>
								<Button
									size="sm"
									variant="outline"
									onClick={handleDownload}
									className="gap-2 mr-8"
								>
									<Download className="h-4 w-4" /> Télécharger
								</Button>
							</div>
						</DialogHeader>

						<div className="flex-1 w-full bg-slate-100 overflow-y-auto p-4 flex justify-center items-start">
							<SecureMedia
								url={fileData.url}
								type={fileData.type}
								className="max-w-full h-auto shadow-2xl"
							/>
						</div>
					</DialogContent>
				</Dialog>

				<div className="flex items-center justify-between p-2 px-3 border-t bg-slate-50/50">
					<div className="flex flex-col min-w-0">
						<span className="text-[10px] font-medium text-slate-700 truncate">
							{fileData.name}
						</span>
						{fileData.size && (
							<span className="text-[9px] text-slate-500">
								{(fileData.size / 1024).toFixed(0)} KB
							</span>
						)}
					</div>
					<Button
						variant="outline"
						size="icon"
						onClick={handleDownload}
						className="h-7 w-7 bg-white hover:bg-slate-50 border-slate-200 shadow-sm"
					>
						<Download className="h-3.5 w-3.5 text-slate-600" />
					</Button>
				</div>
			</div>
		</div>
	);
};
