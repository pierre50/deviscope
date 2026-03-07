"use client";

import type { ProjectListItem, StepId } from "@deviscope/shared";
import {
	Archive,
	FileText,
	MoreHorizontal,
	RotateCcw,
	Trash2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useProjects } from "@/context/ProjectsContext";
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
} from "../ui/AlertDialog";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { Callout } from "../ui/Callout";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "../ui/DropdownMenu";
import { Typography } from "../ui/Typography";

interface ProjectItemProps {
	project: ProjectListItem;
	showActions?: boolean;
}

function getProjectTag(currentStep: StepId): {
	label: string;
	color:
		| "secondary"
		| "primaryGlass"
		| "successGlass"
		| "destructiveGlass"
		| "primary"
		| "success"
		| "destructive"
		| "outline"
		| "warningGlass"
		| "glass"
		| null
		| undefined;
} | null {
	switch (currentStep) {
		case "INFO_COLLECT":
		case "LOCATION_CHECK":
		case "LOCATION_UPDATE":
			return { label: "Estimation en cours", color: "primaryGlass" };
		case "QUOTE_COLLECT":
			return { label: "Devis en cours", color: "primaryGlass" };
		case "ANALYZE_CONFIRM":
		case "ANALYZE_DONE":
		case "AFTER_ANALYSIS_HUB":
			return { label: "Analysé", color: "successGlass" };
		case "ANALYZE_ERROR":
			return { label: "Erreur", color: "destructiveGlass" };
		default:
			return null;
	}
}

export const ProjectItem = ({
	project,
	showActions = false,
}: ProjectItemProps) => {
	const router = useRouter();
	const { deleteProject, archiveProject, restoreProject } = useProjects();

	const step = getProjectTag(project.currentStep);

	return (
		<Callout
			icon={project.status === "archived" ? Archive : FileText}
			isClickable
			showArrow={false}
			onClick={() => router.push(`/projects/${project.id}`)}
		>
			<div className="flex justify-between items-center">
				<div className="overflow-hidden">
					<div className="flex items-start justify-between gap-2">
						<div className="flex gap-3 overflow-hidden">
							<Typography variant="div" bold className="truncate">
								{project.name || "Nouveau Projet"}
							</Typography>
							{step && <Badge variant={step.color}>{step.label}</Badge>}
						</div>
					</div>

					<Typography variant="sm" color="muted">
						Créé le{" "}
						{new Date(project.createdAt).toLocaleDateString("fr-FR", {
							day: "numeric",
							month: "long",
							year: "numeric",
						})}
					</Typography>
				</div>

				{showActions && (
					<div
						role="none"
						onClick={(e) => e.stopPropagation()}
						onKeyDown={(e) => e.stopPropagation()}
					>
						<AlertDialog>
							<DropdownMenu>
								<DropdownMenuTrigger asChild>
									<Button
										variant="ghost"
										size="icon"
										leftIcon={MoreHorizontal}
									/>
								</DropdownMenuTrigger>
								<DropdownMenuContent align="end">
									{project.status === "archived" ? (
										<DropdownMenuItem
											onClick={() => restoreProject(project.id)}
										>
											<RotateCcw className="h-4 w-4 mr-2" />
											Restaurer
										</DropdownMenuItem>
									) : (
										<DropdownMenuItem
											onClick={() => archiveProject(project.id)}
										>
											<Archive className="h-4 w-4 mr-2" />
											Archiver
										</DropdownMenuItem>
									)}
									<AlertDialogTrigger asChild>
										<DropdownMenuItem
											className="text-destructive focus:text-destructive"
											onSelect={(e) => e.preventDefault()}
										>
											<Trash2 className="h-4 w-4 mr-2" />
											Supprimer
										</DropdownMenuItem>
									</AlertDialogTrigger>
								</DropdownMenuContent>
							</DropdownMenu>

							<AlertDialogContent>
								<AlertDialogHeader>
									<AlertDialogTitle asChild>
										<Typography variant="h3" color="error">
											Supprimer le projet ?
										</Typography>
									</AlertDialogTitle>
									<AlertDialogDescription>
										Cette action est irréversible. Le projet{" "}
										<strong>{project.name || "Nouveau Projet"}</strong> et
										toutes ses analyses seront définitivement supprimés.
									</AlertDialogDescription>
								</AlertDialogHeader>
								<AlertDialogFooter>
									<AlertDialogCancel>Annuler</AlertDialogCancel>
									<AlertDialogAction asChild>
										<Button
											variant="destructive"
											onClick={() => deleteProject(project.id)}
										>
											Supprimer
										</Button>
									</AlertDialogAction>
								</AlertDialogFooter>
							</AlertDialogContent>
						</AlertDialog>
					</div>
				)}
			</div>
		</Callout>
	);
};
