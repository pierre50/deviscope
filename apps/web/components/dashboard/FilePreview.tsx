"use client";

import type { FileData } from "@deviscope/shared";
import { Download, Eye, Trash2 } from "lucide-react";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "@/components/ui/AlertDialog";
import { Button } from "@/components/ui/Button";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/Dialog";
import { SecureMedia } from "@/components/ui/SecureMedia";
import { Typography } from "../ui/Typography";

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
			{showLabel && (
				/* On utilise 'label' pour le tag au-dessus du fichier */
				<Typography variant="p" color="muted">
					{isBot ? "Document IA" : "Votre document"}
				</Typography>
			)}

			<div className="relative rounded-[var(--radius)] border bg-white shadow-sm overflow-hidden border-slate-200 hover:border-primary transition-colors">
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
								<AlertDialogTitle asChild>
									<Typography variant="h3">Supprimer le document ?</Typography>
								</AlertDialogTitle>
								<Typography variant="p" color="muted">
									Cette action est irréversible. Le fichier{" "}
									<strong className="text-foreground">{fileData.name}</strong>{" "}
									sera définitivement supprimé.
								</Typography>
							</AlertDialogHeader>
							<AlertDialogFooter>
								<AlertDialogCancel asChild>
									<Button variant="ghost">Annuler</Button>
								</AlertDialogCancel>
								<AlertDialogAction asChild>
									<Button variant="destructive" onClick={onDelete}>
										Supprimer
									</Button>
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
									<Eye className="h-5 w-5 text-foreground" />
								</div>
							</div>
						</div>
					</DialogTrigger>

					<DialogContent className="max-w-4xl h-[85vh] flex flex-col p-0 gap-0">
						<DialogHeader className="p-4 border-b bg-white shrink-0">
							<div className="flex items-center justify-between w-full">
								<DialogTitle asChild>
									<Typography variant="p" bold className="truncate pr-8">
										{fileData.name}
									</Typography>
								</DialogTitle>
								<div className="flex items-center gap-2 mr-8">
									<Button
										variant="outline"
										onClick={handleDownload}
										leftIcon={Download}
									>
										Télécharger
									</Button>
								</div>
							</div>
						</DialogHeader>

						<div className="flex-1 w-full bg-muted/50 overflow-y-auto p-4 flex justify-center items-start">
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
						<Typography variant="p" className="truncate">
							{fileData.name}
						</Typography>
						{fileData.size && (
							<Typography variant="xs" color="muted">
								{(fileData.size / 1024).toFixed(0)} KB
							</Typography>
						)}
					</div>
					<Button
						variant="ghost"
						shape="pill"
						size="icon"
						className="h-8 w-8 text-muted-foreground hover:text-primary"
						onClick={handleDownload}
					>
						<Download className="h-4 w-4" />
					</Button>
				</div>
			</div>
		</div>
	);
};
