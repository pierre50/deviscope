"use client";

import { calculateAnalysisCost } from "@deviscope/shared";
import { Loader2, Rocket } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { useProject } from "@/context/project/ProjectProvider";
import { useUser } from "@/context/UserContext";
import { cn } from "@/lib/utils";
import { useConversationalForm } from "../context/ConversationalFormProvider";
import { useExpertise } from "../hooks/useExpertise";

export const AnalyzeButton = () => {
	const router = useRouter();
	const { analyzeJob, isAnalyzing } = useProject();

	const { messages, activeGroupId } = useConversationalForm();

	const analysisCost = calculateAnalysisCost(messages, activeGroupId);

	const { profile } = useUser();

	const { handleStartExpertise } = useExpertise();

	const onFinalClick = async () => {
		if (!profile) {
			/*if (preventStartAnalyze) {
				preventStartAnalyze();
			}*/
			router.push("/login");
		} else {
			await handleStartExpertise();
		}
	};

	return (
		<div className="flex flex-col items-center gap-4 pt-4">
			<Button
				className={cn(
					"relative h-14 px-8 overflow-hidden transition-all duration-200",
					// Utilisation brute de ta variable de thème
					"bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg",
					// Suppression des ombres externes, juste un léger relief interne
					"shadow-[inset_0_1px_0_0_rgba(255,255,255,0.2)]",
					"active:scale-[0.98]",
					isAnalyzing && "opacity-90",
				)}
				onClick={onFinalClick}
				disabled={isAnalyzing}
			>
				{/* Progress Bar : Voile blanc qui remplit le bouton */}
				{isAnalyzing && analyzeJob && analyzeJob.progress > 0 && (
					<div
						className="absolute inset-0 bg-white/20 transition-all duration-500"
						style={{ width: `${analyzeJob.progress}%` }}
					/>
				)}

				<div className="relative z-10 flex items-center gap-4">
					{isAnalyzing ? (
						<div className="flex items-center gap-2">
							<Loader2 className="h-4 w-4 animate-spin" />
							<span className="text-sm font-bold uppercase tracking-widest">
								Expertise {analyzeJob.progress}%
							</span>
						</div>
					) : (
						<>
							<div className="flex items-center gap-2.5">
								<Rocket className="h-5 w-5" />
								<span className="font-black uppercase tracking-tight text-base">
									Lancer l'expertise
								</span>
							</div>

							{/* Séparateur vertical */}
							<div className="h-5 w-[1px] bg-primary-foreground/20" />

							{/* Coût */}
							<div className="flex flex-col items-start leading-none">
								<span className="text-[10px] font-black uppercase tracking-wider opacity-90">
									{analysisCost} CRÉDITS
								</span>
							</div>
						</>
					)}
				</div>
			</Button>
			{isAnalyzing && (
				<p className="text-[10px] text-slate-400 animate-pulse uppercase font-bold tracking-widest">
					Traitement des données en cours
				</p>
			)}
		</div>
	);
};
