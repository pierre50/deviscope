"use client";

import type { FileData } from "@deviscope/shared";
import { Download, Eye, Loader2, Trash2 } from "lucide-react";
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
import { cn } from "@/lib/utils";
import { Card } from "../ui/Card";
import { Typography } from "../ui/Typography";

interface FilePreviewProps {
	fileData: FileData;
	onDelete?: () => void;
	uploading?: boolean;
}

export const FilePreview = ({
	fileData,
	onDelete,
	uploading,
}: FilePreviewProps) => {
	const handleDownload = (e: React.MouseEvent) => {
		if (uploading) return;
		e.stopPropagation();
		const link = document.createElement("a");
		link.href = fileData.url;
		link.download = fileData.name;
		document.body.appendChild(link);
		link.click();
		document.body.removeChild(link);
	};

	return (
		<div
			className={cn(
				"flex flex-col gap-2 w-full max-w-[240px] group relative",
				uploading && "pointer-events-none",
			)}
		>
			<Card className="relative overflow-hidden border-slate-200 shadow-sm">
				<Dialog>
					<DialogTrigger asChild disabled={uploading}>
						<div
							className={cn(
								"relative cursor-pointer w-full h-32 bg-slate-50 flex items-center justify-center overflow-hidden isolate",
								uploading && "cursor-wait",
							)}
						>
							{/* Média avec blur conditionnel */}
							<SecureMedia
								url={fileData.url}
								alt={fileData.name}
								type={fileData.type}
								className={cn(
									"h-full w-full object-cover transition-all duration-700",
									uploading
										? "blur-md scale-110 opacity-50"
										: "scale-100 opacity-100",
								)}
							/>

							{/* Overlay d'uploading (uniquement sur le média) */}
							{uploading && (
								<div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-white/30 backdrop-blur-[1px]">
									<div className="relative">
										<Loader2 className="h-4 w-4 animate-spin text-primary" />
									</div>
									<Typography
										variant="xs"
										color="primary"
										bold
										className="mt-2 animate-pulse"
									>
										Envoi...
									</Typography>
								</div>
							)}

							{!uploading && (
								<div className="absolute inset-0 bg-black/5 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center z-10">
									<div className="bg-white/90 p-2 rounded-full shadow-sm">
										<Eye className="h-5 w-5 text-foreground" />
									</div>
								</div>
							)}
						</div>
					</DialogTrigger>

					<DialogContent className="max-w-4xl h-[85vh]">
						<DialogHeader>
							<div className="flex items-center justify-between w-full">
								<DialogTitle>{fileData.name}</DialogTitle>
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
						<div className="overflow-y-auto">
							<SecureMedia url={fileData.url} type={fileData.type} />
						</div>
					</DialogContent>
				</Dialog>

				{/* Footer de la Card - Toujours net */}
				<div className="relative flex items-center justify-between p-2 px-3 border-t bg-white z-30">
					<div className="flex flex-col min-w-0">
						<Typography variant="p" className="truncate font-medium text-sm">
							{fileData.name}
						</Typography>
						<Typography variant="xs" color="muted">
							{uploading
								? "Traitement..."
								: fileData.size && `${(fileData.size / 1024).toFixed(0)} KB`}
						</Typography>
					</div>

					{!uploading && (
						<Button
							variant="ghost"
							shape="pill"
							size="icon"
							className="h-8 w-8 text-muted-foreground hover:text-primary transition-colors"
							onClick={handleDownload}
						>
							<Download className="h-4 w-4" />
						</Button>
					)}
				</div>

				{/* Bouton Delete positionné de manière absolue par rapport à la Card */}
				{onDelete && !uploading && (
					<AlertDialog>
						<AlertDialogTrigger asChild>
							<Button
								variant="destructive"
								size="icon"
								className="absolute top-2 right-2 h-7 w-7 z-40 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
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
			</Card>
		</div>
	);
};
