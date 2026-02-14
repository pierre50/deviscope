"use client";

import { STORAGE_KEYS } from "@deviscope/shared";
import { RotateCcw } from "lucide-react";
import { toast } from "sonner";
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
import { Button } from "@/components/ui/Button";
import { Typography } from "@/components/ui/Typography";
import { useProject } from "@/context/project/ProjectProvider";
import { useUser } from "@/context/UserContext";
import { useCreateProject } from "../../hooks/useCreateProject";
import { useConversationalForm } from "../context/ConversationalFormProvider";

interface ChatHeaderProps {
	projectId?: string;
}

export function ChatHeader({ projectId }: ChatHeaderProps) {
	const { profile } = useUser();
	const { project, setProject } = useProject();
	const { messages } = useConversationalForm();
	const { createProject } = useCreateProject();

	const messagesCount = messages.length;

	const onReset = async () => {
		const newProject = await createProject();
		setProject(newProject);
		if (!profile) {
			localStorage.setItem(STORAGE_KEYS.TEMP_PROJECT_ID, newProject.id);
		}
		toast.success("La session a été réinitialisée.");
	};

	return (
		<div className="flex-none w-full bg-white border-b relative">
			<div className="px-6 py-4 flex justify-between items-center">
				<div className="flex items-center gap-2 flex-1">
					<Typography variant="p">
						{project?.name ? "Projet Actif" : "Simulation IA"}
					</Typography>
				</div>

				<div className="flex justify-end flex-1">
					{!projectId && !profile && messagesCount > 1 && (
						<AlertDialog>
							<AlertDialogTrigger asChild>
								<Button leftIcon={RotateCcw} variant="ghost">
									Recommencer
								</Button>
							</AlertDialogTrigger>
							<AlertDialogContent className="rounded-[var(--radius)] border-none shadow-2xl">
								<AlertDialogHeader>
									<AlertDialogTitle>
										<Typography variant="h3">Tout recommencer ?</Typography>
									</AlertDialogTitle>
									<AlertDialogDescription>
										Cette action effacera toute votre progression actuelle. Vous
										devrez reprendre l'analyse depuis le début.
									</AlertDialogDescription>
								</AlertDialogHeader>
								<AlertDialogFooter className="gap-2 sm:gap-0">
									<AlertDialogCancel>Continuer l'analyse</AlertDialogCancel>
									<AlertDialogAction onClick={onReset}>
										<Button variant="destructive">Oui, réinitialiser</Button>
									</AlertDialogAction>
								</AlertDialogFooter>
							</AlertDialogContent>
						</AlertDialog>
					)}
				</div>
			</div>
		</div>
	);
}
