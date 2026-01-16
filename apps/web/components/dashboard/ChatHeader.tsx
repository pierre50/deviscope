"use client";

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
} from "@/components/ui/alert-dialog";
import type { StepId } from "@/config/steps";
import { useUser } from "@/context/UserContext";
import type {
	LoopIndexes,
	Message,
	ProjectAnswers,
	ProjectFile,
} from "@/types/project";
import { Button } from "../ui/button";

interface ChatHeaderProps {
	messagesCount: number;
	currentStep: StepId;
	path: StepId[];
	projectId?: string;
	setLoopIndexes: React.Dispatch<React.SetStateAction<LoopIndexes>>;
	setPath: React.Dispatch<React.SetStateAction<StepId[]>>;
	setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
	setCurrentStep: React.Dispatch<React.SetStateAction<StepId>>;
	setAnswers: React.Dispatch<React.SetStateAction<ProjectAnswers>>;
	setFiles: React.Dispatch<React.SetStateAction<ProjectFile[]>>;
}

export function ChatHeader({
	messagesCount,
	currentStep,
	path,
	projectId,
	setMessages,
	setAnswers,
	setPath,
	setLoopIndexes,
	setCurrentStep,
	setFiles,
}: ChatHeaderProps) {
	const { profile } = useUser();

	const isFinalStep = currentStep === "FINAL_CONFIRM";
	const estimatedTotalSteps = 12;
	const progressPercentage = isFinalStep
		? 100
		: Math.min(Math.round((path.length / estimatedTotalSteps) * 100), 95);

	const onReset = () => {
		localStorage.removeItem("deviscope_temp_project");
		localStorage.removeItem("temp_id");

		setMessages([]);
		setAnswers({});
		setPath([]);
		setLoopIndexes({});

		const startStep = "START";
		setCurrentStep(startStep);
		setFiles([]);

		toast.success("La session a été réinitialisée.");
	};

	return (
		<div className="flex-none w-full bg-white border-b relative">
			{/* Barre de progression */}
			<div className="absolute top-0 left-0 w-full h-[3px] bg-slate-100">
				<div
					className="h-full bg-blue-600 transition-all duration-700 ease-in-out"
					style={{ width: `${progressPercentage}%` }}
				/>
			</div>

			<div className="px-6 py-4 flex justify-between items-center">
				{/* GAUCHE : Statut */}
				<div className="flex items-center gap-2 flex-1">
					<div
						className={`h-2 w-2 rounded-full ${projectId ? "bg-green-500" : "bg-blue-500 animate-pulse"}`}
					/>
					<span className="text-[10px] font-black uppercase tracking-[0.15em] text-slate-400">
						{projectId ? "Projet Actif" : "Simulation IA"}
					</span>
				</div>

				{/* MILIEU : Pourcentage */}
				<div className="flex flex-col items-center flex-1">
					<span className="text-[9px] font-bold text-slate-400 uppercase tracking-tight">
						Avancement
					</span>
					<div className="flex items-center gap-1">
						<span className="text-sm font-black text-slate-700">
							{progressPercentage}%
						</span>
					</div>
				</div>

				{/* DROITE : Action Recommencer avec AlertDialog */}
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
							<AlertDialogContent className="rounded-[32px] border-none shadow-2xl">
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
									<AlertDialogCancel className="rounded-2xl border-slate-200 text-slate-600 hover:bg-slate-50">
										Continuer l'analyse
									</AlertDialogCancel>
									<AlertDialogAction
										onClick={onReset}
										className="rounded-2xl bg-red-500 hover:bg-red-600 text-white font-bold transition-colors"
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
