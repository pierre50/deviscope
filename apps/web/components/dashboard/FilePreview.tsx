"use client";

import type { FileData } from "@deviscope/shared";
import { Download, Eye, Trash2 } from "lucide-react"; // Ajout de Trash2
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "@/components/ui/AlertDialog";
import { Button } from "@/components/ui/Buttond";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/Dialogd";
import { SecureMedia } from "../ui/SecureMedia";

interface FilePreviewProps {
	fileData: FileData;
	isBot?: boolean;
	showLabel?: boolean;
	onDelete?: () => void;
}

export const FilePreview = ({
	fileData,
	isBot = false,
	showLabel = false,
	onDelete,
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
		<div className="flex flex-col gap-2 w-full max-w-[240px] group">
			{/* Ajout de 'group' ici */}
			{showLabel && (
				<p className="text-[10px] uppercase font-bold opacity-60 tracking-wider">
					{isBot ? "Document IA" : "Votre document"}
				</p>
			)}
			<div className="relative rounded-[var(--radius)] border bg-white shadow-sm overflow-hidden border-slate-200 hover:border-primary transition-colors">
				{/* BOUTON SUPPRIMER (Affiche au survol de la card) */}
				{onDelete && (
					<AlertDialog>
						<AlertDialogTrigger asChild>
							<Button
								variant="destructive"
								size="icon"
								className="absolute top-2 right-2 h-7 w-7 z-10 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
								onClick={(e) => e.stopPropagation()}
							>
								<Trash2 className="h-3.5 w-3.5" />
							</Button>
						</AlertDialogTrigger>
						<AlertDialogContent>
							<AlertDialogHeader>
								<AlertDialogTitle>Supprimer le document ?</AlertDialogTitle>
								<AlertDialogDescription>
									Cette action est irréversible. Le fichier{" "}
									<strong>{fileData.name}</strong> sera définitivement supprimé.
								</AlertDialogDescription>
							</AlertDialogHeader>
							<AlertDialogFooter>
								<AlertDialogCancel>Annuler</AlertDialogCancel>
								<AlertDialogAction
									onClick={onDelete}
									className="bg-red-600 hover:bg-red-700"
								>
									Supprimer
								</AlertDialogAction>
							</AlertDialogFooter>
						</AlertDialogContent>
					</AlertDialog>
				)}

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
								<div className="flex items-center gap-2 mr-8">
									{/* On peut aussi mettre le delete ici dans le modal si on veut */}
									<Button
										size="sm"
										variant="outline"
										onClick={handleDownload}
										className="gap-2"
									>
										<Download className="h-4 w-4" /> Télécharger
									</Button>
								</div>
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
						className="h-7 w-7 min-w-7 shrink-0 aspect-square bg-white hover:bg-slate-50 border-slate-200 shadow-sm flex items-center justify-center p-0"
					>
						<Download className="h-3.5 w-3.5 text-slate-600" />
					</Button>
				</div>
			</div>
		</div>
	);
};
