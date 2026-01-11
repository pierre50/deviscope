"use client";

import { Download, Eye, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";

interface FilePreviewProps {
	fileData: {
		name: string;
		url: string;
		type: string;
		size?: number;
	};
	isBot?: boolean;
}

export const FilePreview = ({ fileData, isBot = false }: FilePreviewProps) => {
	const isImage = fileData.type.startsWith("image/");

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
			<p className="text-[10px] uppercase font-bold opacity-60 tracking-wider">
				{isBot ? "Document IA" : "Votre document"}
			</p>

			<div className="relative rounded-2xl border bg-white shadow-sm overflow-hidden border-slate-200 hover:border-blue-400 transition-colors">
				<Dialog>
					<DialogTrigger asChild>
						<div className="relative cursor-pointer w-full h-32 bg-slate-50 flex items-center justify-center">
							{isImage ? (
								<img
									src={fileData.url}
									alt={fileData.name}
									className="h-full w-full object-cover"
								/>
							) : (
								<div className="flex flex-col items-center gap-2">
									<div className="p-3 bg-red-50 rounded-xl">
										<FileText className="h-8 w-8 text-red-600" />
									</div>
									<span className="text-[11px] font-medium px-4 text-center line-clamp-1">
										{fileData.name}
									</span>
								</div>
							)}
							<div className="absolute inset-0 bg-black/10 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
								<div className="bg-white/90 p-2 rounded-full shadow-lg">
									<Eye className="h-5 w-5 text-slate-900" />
								</div>
							</div>
						</div>
					</DialogTrigger>

					<DialogContent className="max-w-4xl h-[85vh] flex flex-col p-0 overflow-hidden">
						<DialogHeader className="p-4 border-b bg-white flex flex-row items-center justify-between space-y-0">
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
						</DialogHeader>
						<div className="flex-1 w-full bg-slate-100 flex items-center justify-center">
							{isImage ? (
								<img
									src={fileData.url}
									alt="Plein écran"
									className="max-w-full max-h-full object-contain"
								/>
							) : (
								<iframe
									src={fileData.url}
									className="w-full h-full"
									title="Lecteur PDF"
								/>
							)}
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
						size="icon" // On utilise la taille icon de shadcn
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
