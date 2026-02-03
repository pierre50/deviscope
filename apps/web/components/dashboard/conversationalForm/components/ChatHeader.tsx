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
					<span className="text-[10px] font-black uppercase tracking-[0.15em] text-slate-400">
						{project?.name ? "Projet Actif" : "Simulation IA"}
					</span>
				</div>

				<div className="flex justify-end flex-1">
					{!projectId && !profile && messagesCount > 1 && (
						<AlertDialog>
							<AlertDialogTrigger asChild>
								<Button
									variant="ghost"
									size="sm"
									className="h-auto p-0 hover:bg-transparent group flex items-center gap-1.5 text-[10px] font-bold text-slate-400 hover:text-red-500 transition-colors uppercase tracking-tight"
								>
									<RotateCcw className="h-3 w-3 group-hover:rotate-[-45deg] transition-transform" />
									<span>Recommencer</span>
								</Button>
							</AlertDialogTrigger>
							<AlertDialogContent className="rounded-[var(--radius)] border-none shadow-2xl">
								<AlertDialogHeader>
									<AlertDialogTitle className="text-xl font-bold">
										Tout recommencer ?
									</AlertDialogTitle>
									<AlertDialogDescription className="text-slate-500">
										Cette action effacera toute votre progression actuelle. Vous
										devrez reprendre l'analyse depuis le début.
									</AlertDialogDescription>
								</AlertDialogHeader>
								<AlertDialogFooter className="gap-2 sm:gap-0">
									<AlertDialogCancel className="rounded-[var(--radius)] border-slate-200 text-slate-600 hover:bg-slate-50">
										Continuer l'analyse
									</AlertDialogCancel>
									<AlertDialogAction
										onClick={onReset}
										className="bg-red-600 hover:bg-red-700 text-white font-bold"
									>
										Oui, réinitialiser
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
