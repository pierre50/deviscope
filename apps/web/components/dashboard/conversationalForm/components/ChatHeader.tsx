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
} from "@/components/ui/AlertDialog";
import { useUser } from "@/context/UserContext";
import { Button } from "../../../ui/Button";
import { useConversationalForm } from "../context/ConversationalFormProvider";

interface ChatHeaderProps {
	projectId?: string;
}

export function ChatHeader({ projectId }: ChatHeaderProps) {
	const { profile } = useUser();
	const {
		currentStep,
		setCurrentStep,
		setLoopIndexes,
		setMessages,
		setAnswers,
		path,
		setPath,
		messages,
	} = useConversationalForm();

	const messagesCount = messages.length;
	const isFinalStep = currentStep === "ANALYSE_CONFIRM";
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

		toast.success("La session a été réinitialisée.");
	};

	return (
		<div className="flex-none w-full bg-white border-b relative">
			<div className="absolute top-0 left-0 w-full h-[3px] bg-slate-100">
				<div
					className="h-full bg-primary transition-all duration-700 ease-in-out"
					style={{ width: `${progressPercentage}%` }}
				/>
			</div>

			<div className="px-6 py-4 flex justify-between items-center">
				<div className="flex items-center gap-2 flex-1">
					<div
						className={`h-2 w-2 rounded-full ${projectId ? "bg-green-500" : "bg-primary animate-pulse"}`}
					/>
					<span className="text-[10px] font-black uppercase tracking-[0.15em] text-slate-400">
						{projectId ? "Projet Actif" : "Simulation IA"}
					</span>
				</div>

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
										className="rounded-[var(--radius)] bg-red-500 hover:bg-red-600 text-white font-bold transition-colors"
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
